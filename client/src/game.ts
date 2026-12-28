import * as THREE from 'three';
import { Guide } from './kelias.ts';
import { free } from './render/free.ts';
import { ANIMALS, type AnimalId } from '../../shared/animals.ts';
import { CAM } from '../../shared/camera.ts';
import { Space, type Solid } from '../../shared/collision.ts';
import { MAPS, type MapDef } from '../../shared/maps/index.ts';
import { clamp, dirOf, DT, lerp, raySphere, TICK, wrap, yawTo } from '../../shared/math.ts';
import { B, aimOrigin, newBody, stepBody, type Body, type Env, type Hooks, type Input } from '../../shared/movement.ts';
import { F, unpackSelf, type Snap } from '../../shared/protocol.ts';
import { RULES, type Mode, type Phase } from '../../shared/world.ts';
import { skinOf } from '../../shared/skins.ts';
import type { Audio } from './audio.ts';
import type { Controls } from './input.ts';
import type { Net } from './net.ts';
import { settings } from './settings.ts';
import { clearAnimals, makeAnimal, type AnimalMesh } from './render/animals.ts';
import { Animator, restPose, type Pose } from './render/animate.ts';
import { Fx, K } from './render/fx.ts';
import { MapView } from './render/scene.ts';

export interface Info { id: number; name: string; team: 0 | 1; animal: AnimalId; skin: number; bot: number }
export interface Ent { info: Info; am: AnimalMesh; anim: Animator; pose: Pose; buf: { k: number; a: number[] }[]; cur: number[]; f: number; seen: boolean; atkT: number; castT: number; deadT: number; flash: number; stepD: number; hurtT: number; k: number; d: number; as: number; drops: number; it: number[]; dmg: number; alpha: number; hold: number; lag: number; tellT: number }
export interface Hud { phase: Phase; timer: number; score: [number, number]; over: boolean; round: number; egg: { st: string; by: number; team: number; warm: [number, number]; x: number; y: number; z: number; t: number; site: string }; cap: { own: number; prog: number }; blind: number; drops: number; it: number[]; prev: number[]; respawn: number; poison: number }
export type GameEvent = { k: string; [x: string]: unknown };
/** Paskutinis mirties aprašas: kas, kuo ir kiek. */
export interface Fall { by: number; how: string; back: boolean; n: number; tot: number; left: number; t: number }
const lerpA = (a: number, b: number, t: number) => a + wrap(b - a) * t;

export class Game {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(settings.fov, 1, 0.08, 420); map: MapDef; space: Space; env: Env; view: MapView; fx: Fx;
  ents = new Map<number, Ent>(); me: number; mode: Mode; code: string; win: number; team: 0 | 1 = 0;
  pred: Body; pending: Input[] = []; static SEQ = 0; get seq() { return Game.SEQ; } /* bendras visoms rungtynėms, kad pavėlavusi sena komanda neužrakintų naujų */ acc = 0; private err = new THREE.Vector3(); private off = NaN; renderTick = 0; lastSnap = 0; snaps = 0; corr = 0;
  hud: Hud = { phase: 'buy', timer: 0, score: [0, 0], over: false, round: 0, egg: { st: 'none', by: -1, team: -1, warm: [0, 0], x: 0, y: 0, z: 0, t: 0, site: '' }, cap: { own: -1, prog: 0 }, blind: 0, drops: 0, it: [0, 0, 0], prev: [0, 0, 0], respawn: 0, poison: 0 };
  interp = 4; private jit = 0; fall: Fall | null = null; scent: number[][] = []; private camYaw = NaN;
  onEvent: (e: GameEvent) => void = () => {}; spect = -1; kick = 0; fov = settings.fov; private eggMesh: THREE.Group; private camPos = new THREE.Vector3(); private camL = 9; private camY = NaN; private stepT = 0; private tickSec = -1; time = 0; hitT = 9; hitHead = false; hitKill = false; dmgDir: { a: number; t: number }[] = []; nums: { x: number; y: number; z: number; n: number; head: boolean; weak: boolean; t: number; id: number }[] = []; marks: { x: number; y: number; z: number; t: number; id: number }[] = []; wasUlt = false; pubPos = new THREE.Vector3();
  meter = { sum: 0, n: 0, max: 0, t0: 0, t1: 0, idle: 9 }; guide: Guide; private lift = 0; private aimT = 12;
  constructor(m: Record<string, unknown>, public net: Net, public ctl: Controls, public audio: Audio, quality: number) {
    this.me = m.you as number; this.mode = m.mode as Mode; this.code = m.code as string; this.win = m.win as number;
    this.map = MAPS[m.map as string](); this.space = new Space(this.map.solids, this.map.sx, this.map.sz, this.map.pits); this.env = { space: this.space, map: this.map, freeze: true };
    this.view = new MapView(this.map, this.space, quality); this.scene.add(this.view.group); this.scene.fog = new THREE.Fog(this.view.theme.fog, ...this.view.theme.fogD); this.fx = new Fx([0.45, 0.8, 1][quality]); this.scene.add(this.fx.g);
    for (const id of m.broken as number[]) this.breakWall(id, true); for (const s of m.ice as Solid[]) this.addIce(s);
    ctl.quiet = false; this.pred = newBody('lion'); this.roster(m.p as Info[]);
    const e = this.eggMesh = new THREE.Group(), g = new THREE.SphereGeometry(0.42, 18, 14); g.scale(1, 1.28, 1); e.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffc04a, emissive: 0xff8a1a, emissiveIntensity: 0.9, roughness: 0.3 }))); const h = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })); e.add(h); this.scene.add(e); this.guide = new Guide(this);
  }
  dispose() { this.view.dispose(); free(this.scene); this.scene.clear(); clearAnimals(); }
  get my() { return this.ents.get(this.me); }
  roster(L: Info[]) {
    const ids = new Set(L.map((p) => p.id)); for (const [id, e] of this.ents) if (!ids.has(id)) { this.scene.remove(e.am.root); free(e.am.root); this.ents.delete(id); }
    for (const [id, e] of this.ents) if (!L.some((p) => p.id === id)) { this.scene.remove(e.am.root); free(e.am.root); this.ents.delete(id); } // pasitraukę iš žaidimo
    for (const p of L) { let e = this.ents.get(p.id); if (e && (e.info.animal !== p.animal || e.info.skin !== p.skin)) { this.scene.remove(e.am.root); free(e.am.root); this.ents.delete(p.id); e = undefined; } if (e) { e.info = p; continue; } const am = makeAnimal(p.animal, p.skin); this.scene.add(am.root); this.ents.set(p.id, { info: p, am, anim: new Animator(am), pose: restPose(), buf: [], cur: [], f: 0, seen: false, atkT: 9, castT: 9, deadT: -1, flash: 0, stepD: 0, hurtT: 9, k: 0, d: 0, as: 0, drops: 0, it: [0, 0, 0], dmg: 0, alpha: 1, hold: 0, lag: 0, tellT: 0 }); }
    const me = L.find((p) => p.id === this.me); if (me) { this.team = me.team; if (this.pred.animal !== me.animal) { const o = this.pred; this.pred = newBody(me.animal); Object.assign(this.pred, { x: o.x, y: o.y, z: o.z, yaw: o.yaw }); } }
    for (const e of this.ents.values()) { const u = e.am.mat.u; if (e.info.id === this.me) { u.rim.value.setHex(0xfff2d8); u.rimP.value = 0.22; } else if (e.info.team === this.team) { u.rim.value.set(settings.ally); u.rimP.value = 0.55; } else { u.rim.value.set(settings.enemy); u.rimP.value = 1.25; } }
  }
  // ------------------------------------------------------------ iš serverio
  snap(s: Snap) {
    const now = performance.now() / 1000; this.lastSnap = now; this.snaps++;
    const o = s.k - now * TICK; if (Number.isNaN(this.off) || Math.abs(o - this.off) > 30) this.off = o; else this.off += (o - this.off) * (o > this.off ? 0.12 : 0.03); this.jit = Math.max(this.jit * 0.985, Math.abs(o - this.off)); this.interp += (clamp(3 + this.jit * 1.3, this.net.local ? 3 : 4, 8) - this.interp) * 0.05;
    for (const a of s.p) { const e = this.ents.get(a[0]); if (!e) continue; const was = e.f & F.alive; e.f = a[1]; if (a.length > 2) { e.buf.push({ k: s.k, a }); if (e.buf.length > 24) e.buf.shift(); e.seen = true; e.cur = a; } else { e.seen = false; e.buf.length = 0; } if (!was && a[1] & F.alive) { e.deadT = -1; e.buf.splice(0, Math.max(0, e.buf.length - 1)); } }
    const g = s.g, h = this.hud, ph = h.phase; h.phase = g[0] as Phase; h.timer = g[1] as number; h.score = [g[2] as number, g[3] as number]; h.over = !!g[4]; h.round = g[5] as number; h.egg = { st: g[6] as string, by: g[7] as number, x: g[8] as number, y: g[9] as number, z: g[10] as number, t: g[11] as number, site: g[12] as string, team: g[15] as number, warm: [g[16] as number, g[17] as number] }; h.cap = { own: g[13] as number, prog: g[14] as number };
    this.env.calm = !!this.lesson && this.lesson[0] < 4; this.env.freeze = h.phase === 'end' || (this.mode === 'classic' && h.phase === 'buy'); this.space.barriers = this.mode === 'classic' && h.phase === 'buy'; this.view.barriers.visible = this.space.barriers; this.view.who.value.copy(this.pubPos);
    if (ph !== 'buy' && h.phase === 'buy') { this.resetWalls(); this.ctl.quiet = false; }
    if (s.x) { const x = s.x; h.blind = x[0]; h.drops = x[1]; h.it = x.slice(2, 5); h.prev = x.slice(5, 8); h.respawn = x[8]; h.poison = x[9]; }
    const sc = (s as unknown as { sc?: number[][] }).sc; if (sc) for (const q of sc) if (Math.random() < 0.85) this.fx.p.add({ x: q[0], y: 0.12, z: q[1], vy: 0.25, size: 0.34, grow: 0.3, color: 0xc77dff, a: 0.85 * (1 - q[2] / 6.5), kind: K.dot, add: 0.6, life: 0.6 });
    { const ls = (s as unknown as { ls?: number[] }).ls; if (ls) this.lesson = ls; }
    if (s.me) this.reconcile(s.me, s.a, !!s.e?.some((e) => e.k === 'spawn' && e.id === this.me));
    this.fx.syncZones(s.z, this.team, (id) => { const e = this.ents.get(id); return e ? { animal: e.info.animal, skin: e.info.skin } : null; }); this.fx.syncProj(s.j);
    const st = (s as unknown as { st?: number[][] }).st; if (st) for (const [id, k, d, a, mo, dm, i0, i1, i2] of st) { const e = this.ents.get(id); if (e) { e.k = k; e.d = d; e.as = a; e.drops = mo; e.dmg = dm; e.it = [i0, i1, i2]; } }
    if (s.e) for (const e of s.e) this.event(e as GameEvent);
  }
  private reconcile(a: number[], ack: number, born = false) {
    if (born) { unpackSelf(a, this.pred); this.pending = []; this.err.set(0, 0, 0); this.camY = NaN; return; } // atgimimas – ne paklaida
    const p = this.pred, ox = p.x, oy = p.y, oz = p.z; this.pending = this.pending.filter((i) => i.seq > ack);
    const yaw = p.yaw, pitch = p.pitch; unpackSelf(a, p); for (const i of this.pending) stepBody(p, i, this.env, DT); if (!this.pending.length) { p.yaw = yaw; p.pitch = pitch; }
    const ex = ox - p.x, ey = oy - p.y, ez = oz - p.z, d = Math.hypot(ex, ey, ez); this.fixes.push(d); if (this.fixes.length > 3000) this.fixes.shift(); if (d > 0.01) this.corr = Math.max(this.corr * 0.98, d); if (d > 5) { this.err.set(0, 0, 0); this.camY = NaN; } else if (d > 0.002) this.err.add(new THREE.Vector3(ex, ey, ez)); if (this.err.length() > 3) this.err.setLength(3);
  }
  addIce(s: Solid) { this.space.dyn.push(s); this.view.addIce(s); }
  private resetWalls() { for (const s of this.map.solids) if (s.kind === 'break') s.dead = false; for (const m of this.view.breaks.values()) m.visible = true; for (const s of this.space.dyn) this.view.removeIce(s.id); this.space.dyn = []; }
  private breakWall(id: number, quiet = false) { const s = this.map.solids.find((q) => q.id === id); if (!s) return; s.dead = true; const m = this.view.breaks.get(id); if (m) m.visible = false; if (!quiet) { const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2; this.fx.debris(x, 1.6, z); this.audio.play('break', { x, y: 1, z }); } }
  colors(e: Ent) { const s = skinOf(e.info.animal, e.info.skin); return [s.body, s.accent, s.belly]; }

  /** Smūgio svoris: sustabdymas (s), kameros posūkis (laipsniais), garsas. */
  private weight(n: number) { return n > 30 ? { stop: 0.1, deg: 1.4, snd: 'hitH' } : n > 17 ? { stop: 0.066, deg: 0.7, snd: 'hitM' } : { stop: 0.033, deg: 0.3, snd: 'hit' }; }
  private stop(e: Ent | undefined, s: number) { if (e) e.hold = Math.max(e.hold, s); }
  /** Kryptinis kameros smūgis: pikas per 40 ms, nulis iki 290 ms. */
  private jolt(deg: number, yaw: number, pitch: number, back = 0) { const l = Math.hypot(yaw, pitch) || 1; this.jolts.push({ t: 0, y: (yaw / l) * deg, p: (pitch / l) * deg, r: (yaw / l) * deg * 0.4, back }); if (this.jolts.length > 8) this.jolts.shift(); }
  jolts: { t: number; y: number; p: number; r: number; back: number }[] = []; private buf = { atk: 0, ab: [0, 0, 0, 0] }; private lastB = 0;
  event(e: GameEvent) {
    const n = (k: string) => e[k] as number, at = { x: n('x'), y: n('y'), z: n('z') }, A = this.audio;
    switch (e.k) {
      case 'hop': { const q = this.ents.get(n('id')); if (q && n('id') !== this.me) this.hopFx(q.pose.x, q.pose.y, q.pose.z, !!e.b, false); break; }
      case 'heave': { const q = this.ents.get(n('id')); if (q && n('id') !== this.me) this.heave(q); break; }
      case 'atk': { const q = this.ents.get(n('id')); if (!q || n('id') === this.me) break; q.atkT = 0; this.attackFx(q, e.e as number[] | undefined); break; }
      case 'cast': { const q = this.ents.get(n('id')); if (!q || n('id') === this.me) break; q.castT = 0; this.castFx(e.ab as string, at.x, at.y, at.z, n('yaw'), n('pitch'), q); break; }
      case 'ray': { const q = this.ents.get(n('id')); if (!q) break; const E = e.e as number[]; if (e.s === 'hook') { this.fx.tongue(() => this.muzzle(q), E, 0.42); A.play('atk:chameleon', this.muzzle(q), 1.4); } else { const M = this.muzzle(q); this.fx.line([M.x, M.y, M.z], E, 0.05, 0xffe9b8, 0.35); this.fx.hit(E[0], E[1], E[2], 'quill', false); } break; }
      case 'dmg': {
        const q = this.ents.get(n('to')); if (!q) break; if (!e.dot) { q.flash = 1; const W = this.weight(n('n')); this.stop(q, W.stop); this.stop(this.ents.get(n('by')), W.stop); this.fx.hit(at.x, at.y - ANIMALS[q.info.animal].h * 0.4, at.z, e.t as string, !!e.head); } else q.flash = Math.max(q.flash, 0.2); q.hurtT = 0;
        if (n('by') === this.me && n('to') !== this.me) { const M = this.meter; if (M.idle > 4) { M.sum = M.n = M.max = 0; M.t0 = this.time; } M.idle = 0; M.t1 = this.time; M.sum += n('n'); M.n++; M.max = Math.max(M.max, n('n')); this.hitT = 0; this.hitHead = !!e.head; this.hitKill = false; if (!e.dot) { const W = this.weight(n('n')); if (e.head) A.play('head', null, 0.8); A.play(W.snd, null, 0.8); A.play('imp:' + this.pred.animal, null, 0.6); const mel = ANIMALS[this.pred.animal].atk.kind === 'melee'; this.jolt(W.deg, mel ? (this.my?.anim.swing ?? 1) : 0.15, mel ? -0.35 : 1, W.stop > 0.09 ? 0.04 : 0); if (W.stop > 0.09) this.fx.dust(at.x, at.y - 0.4, at.z, 6); } this.nums.push({ ...at, n: n('n'), head: !!e.head, weak: !!e.w, t: 0, id: n('to') }); if (this.nums.length > 24) this.nums.shift(); }
        if (n('to') === this.me) { const k = `${n('by')}|${e.how}`, w = this.took.get(k) ?? { by: n('by'), how: String(e.how), n: 0, c: 0 }; w.n += n('n'); w.c++; this.took.set(k, w); if (!e.dot) { A.play('hurt', null, 0.7); { const q = this.ents.get(n('by')); if (q) A.play('imp:' + q.info.animal, null, 0.5); } const w = this.ents.get(n('by')), k = w && w.cur.length ? yawTo(w.cur[2] - this.pred.x, w.cur[4] - this.pred.z) - this.ctl.yaw : Math.PI; this.jolt(clamp(0.5 + n('n') / 45, 0.5, 1.5), -Math.sin(k), Math.cos(k) * 0.8); } const b = this.ents.get(n('by')); if (b && n('by') !== this.me && b.cur.length) this.dmgDir.push({ a: yawTo(b.cur[2] - this.pred.x, b.cur[4] - this.pred.z), t: 0 }); if (this.dmgDir.length > 6) this.dmgDir.shift(); }
        break;
      }
      case 'kill': { const q = this.ents.get(n('id')); if (!q) break; q.deadT = 0; q.cur[2] = at.x; q.cur[3] = at.y; q.cur[4] = at.z; const kind = q.info.animal === 'eagle' ? K.feather : ['frog', 'cobra', 'anaconda', 'chameleon'].includes(q.info.animal) ? K.leaf : K.dot; setTimeout(() => this.fx.puff(at.x, at.y, at.z, this.colors(q), kind), 420); A.play('death', at); if (n('by') === this.me && n('id') !== this.me) { A.play('kill', null); this.hitT = 0; this.hitKill = true; this.jolt(1.8, 0.3, 1); this.stop(this.my, 0.13); } if (n('id') === this.me) { this.spect = -1; this.camYaw = this.ctl.yaw; this.fall = { by: n('by'), how: e.how as string, back: !!e.head, n: n('n'), tot: n('tot'), left: n('left'), t: 0 }; } break; }
      case 'tell': { const q = this.ents.get(n('id')); if (q) q.tellT = n('t'); this.fx.ring(n('x'), 0.05, n('z'), n('r'), 0xff5a2a, n('t')); this.fx.ring(n('x'), 0.05, n('z'), n('r') * 0.6, 0xffb02a, n('t')); A.play('roar', { x: n('x'), y: 1, z: n('z') }, 0.5); break; }
      case 'slam': { const q = this.ents.get(n('id')); if (q) { q.atkT = 0; q.tellT = 0; } this.fx.dust(n('x'), 0, n('z'), 26, 0xe2cfa2, 6); this.fx.ring(n('x'), 0.1, n('z'), n('r'), 0xfff0c0, 0.35); A.play('stepBig', { x: n('x'), y: 0, z: n('z') }, 1.4); break; }
      case 'lessonBack': this.err.set(0, 0, 0); this.pending = []; this.ctl.yaw = 0; break;
      case 'spawn': { const q = this.ents.get(n('id')); if (q) { q.deadT = -1; q.anim.pts = []; } if (n('id') === this.me) { this.err.set(0, 0, 0); this.camY = NaN; this.pending = []; this.spect = -1; this.fall = null; this.took.clear(); } break; }
      case 'break': this.breakWall(n('id')); break;
      case 'crack': { const s = this.map.solids.find((q) => q.id === n('id')) ?? this.space.dyn.find((q) => q.id === n('id')); if (s) { const p = { x: (s.x0 + s.x1) / 2, y: 1.4, z: (s.z0 + s.z1) / 2 }; A.play(s.kind === 'ice' ? 'ice' : 'crack', p); this.fx.burst(p.x, p.y, p.z, 9, { colors: s.kind === 'ice' ? [0xdff6ff, 0x9fdcff] : [0x8a5a30, 0xb8834e], kind: K.feather, size: 0.2, grav: 9, sp: 4, spread: 0.9, life: 0.7 }); } break; }
      case 'ice': this.addIce(e.s as Solid); break;
      case 'iceEnd': this.space.dyn = this.space.dyn.filter((s) => s.id !== n('id')); this.view.removeIce(n('id')); this.fx.burst(at.x, 1.2, at.z, 40, { colors: [0xdff6ff, 0x9fdcff], kind: K.feather, size: 0.32, grav: 11, sp: 5, spread: 1.6, life: 1 }); A.play('ice', at); break;
      case 'boom': this.fx.burst(at.x, at.y, at.z, 14, { colors: [0xffe45c, 0xffffff], kind: K.feather, sp: 6, size: 0.24, life: 0.35 }); break;
      case 'pop': this.fx.burst(at.x, at.y, at.z, 10, { colors: e.s === 'frog' ? [0x9fe8d0, 0xffffff] : [0x9be03a, 0xd7ff6a], sp: 3.4, size: 0.16, grav: 6, life: 0.4 }); A.play('splat', at, 0.4); break;
      case 'fx': { const q = this.ents.get(n('id')); if (e.s === 'emerge') { this.fx.emerge(at.x, at.y, at.z); A.play('dig', at); if (q) q.castT = 0; } else if (e.s === 'paint') { this.fx.paint(at.x, at.y, at.z); A.play('splat', at, 1.3); } else if (e.s === 'impact') { this.fx.burst(at.x, at.y, at.z, 22, { colors: [0xffffff, 0xffd27a], kind: K.star, sp: 8, size: 0.32, add: 0.8, life: 0.35 }); this.fx.ring(at.x, at.y - 0.6, at.z, 1.8, 0xffe0a0, 0.3); A.play('boom', at, 0.6); } else if (e.s === 'crash') { this.fx.burst(at.x, at.y + 0.8, at.z, 26, { colors: [0xe8dcc0, 0xb9a988], kind: K.smoke, sp: 5, size: 0.6, life: 0.7 }); this.fx.shake = Math.max(this.fx.shake, n('id') === this.me ? 0.6 : 0.15); A.play('crash', at); } else { this.fx.emerge(at.x, at.y, at.z); A.play(e.s === 'trap' ? 'atk:porcupine' : 'boom', at, 1.2); } break; }
      case 'heal': if (n('to') === this.me || n('by') === this.me) { const q = this.ents.get(n('to')); if (q?.cur.length && Math.random() < 0.5) this.fx.burst(q.pose.x, q.pose.y + 0.6, q.pose.z, 3, { color: 0x7dffa8, kind: K.star, sp: 1, up: 2, size: 0.26, add: 1, life: 0.8 }); if (n('n') > 20) A.play('heal', null, 0.8); } break;
      case 'blind': if (n('id') === this.me) A.play('blind', null); break;
      case 'snd': if (e.s !== 'hop') A.play(e.s as string, at, 0.8); break;
      case 'thud': A.play('thud', at, 0.8); this.fx.burst(at.x, at.y, at.z, 4, { colors: [0xb8834e], sp: 2, size: 0.12, grav: 8, life: 0.4 }); break;
      case 'over': A.play('over', null, 0.9); break; case 'gift': if (n('to') === this.me || n('id') === this.me) A.play('buy', null); break;
      case 'egg': if (e.s === 'appear') { A.play('appear', null, 0.8); this.fx.ring(at.x, at.y + 0.1, at.z, 7, 0xffb03a, 0.9); this.fx.burst(at.x, at.y + 0.8, at.z, 50, { colors: [0xffc04a, 0xfff0b0], kind: K.star, sp: 7, size: 0.36, add: 1, life: 0.9, up: 4 }); } else if (e.s === 'placed') A.play(n('team') === this.team ? 'placed' : 'placedBad', null); else if (e.s === 'pick' || e.s === 'loot') A.play(n('team') === this.team ? 'pick' : 'pickBad', null, 0.8); else if (e.s === 'placing' || e.s === 'looting') A.play(e.s === 'placing' ? 'dig' : 'crack', at, 1.4); else if (e.s === 'hatched') { this.fx.burst(at.x, at.y + 0.7, at.z, 120, { colors: [0xffc04a, 0xfff0b0, 0xff7a2a], kind: K.star, sp: 14, size: 0.5, add: 1, life: 1.2, up: 5 }); this.fx.ring(at.x, at.y, at.z, 16, 0xffb03a, 1); this.fx.shake = 0.7; A.play('boom', at, 2); } break;
      case 'live': A.play('live', null, 0.9); break;
      case 'roundEnd': A.play(n('w') === this.team ? 'win' : 'lose', null, 0.7); break;
      case 'end': A.play(n('w') === this.team ? 'win' : 'lose', null, 1); break;
    }
    this.onEvent(e);
  }
  muzzle(e: Ent) { const m = e.am.model.muzzle, s = e.am.model.scale, p = e.pose, up = e.f & F.rear && e.info.animal === 'cobra' ? 1 : 0; return new THREE.Vector3(p.x + Math.cos(p.yaw) * m[0] * s, p.y + m[1] * s + up, p.z + Math.sin(p.yaw) * m[0] * s); }
  /** Užmojis: poza ir garsas tame pačiame kadre kaip paspaudimas. */
  private heave(e: Ent) { const id = e.info.animal; e.atkT = -ANIMALS[id].atk.wind!; this.audio.play('heave:' + id, this.muzzle(e), e.info.id === this.me ? 0.6 : 1.2); if (ANIMALS[id].atk.wind! >= 0.2) { this.fx.dust(e.pose.x, e.pose.y, e.pose.z, 4); if (e.info.team !== this.team) this.fx.ring(e.pose.x, e.pose.y, e.pose.z, ANIMALS[id].atk.range, 0xff3a1c, ANIMALS[id].atk.wind!); } }
  private attackFx(e: Ent, ends?: number[]) {
    const id = e.info.animal, a = ANIMALS[id].atk, p = e.pose, M = this.muzzle(e); this.audio.play('atk:' + id, M, e.info.id === this.me ? 0.75 : 1.1);
    if (a.kind === 'melee') this.fx.slash(p.x + Math.cos(p.yaw) * 0.9, p.y + ANIMALS[id].h * 0.75 + p.pitch * 0.6, p.z + Math.sin(p.yaw) * 0.9, p.yaw, e.anim.swing, { lion: 0xffd27a, bear: 0xdff2ff, mole: 0xf2d0b0, anaconda: 0xd8f08a, rhino: 0xffe2b0 }[id as string] ?? 0xffffff, a.range / 2.6, id === 'anaconda' || id === 'rhino' ? 1 : 3);
    if (ends) for (let i = 0; i < ends.length; i += 3) { const E = [ends[i], ends[i + 1], ends[i + 2]]; if (id === 'chameleon') this.fx.tongue(() => this.muzzle(e), E, 0.24); else { this.fx.line([M.x, M.y, M.z], E, id === 'eagle' ? 0.03 : 0.018, id === 'eagle' ? 0xffe9c0 : 0xf5e3c0, 0.13); this.fx.burst(E[0], E[1], E[2], 2, { color: 0xf0dcb4, sp: 2, size: 0.12, life: 0.25 }); } }
  }
  private castFx(ab: string, x: number, y: number, z: number, yaw: number, pitch: number, e: Ent) { this.fx.cast(ab, x, y, z, yaw, pitch, ANIMALS[e.info.animal].h * 0.8); this.audio.play(this.audio.castSound(ab), { x, y, z }, 1.2); }
  /** Atšokis: dulkės iš po kojų ir mostas; sunkieji sudunda ir įsiremia. */
  private hopFx(x: number, y: number, z: number, brace: boolean, mine: boolean) { this.fx.dust(x, y, z, brace ? 14 : 8); this.audio.play(brace ? 'brace' : 'hop', mine ? null : { x, y, z }, mine ? 0.7 : 0.9); if (brace) this.fx.ring(x, y + 0.05, z, 1.5, 0xf2dfb0, 0.35); }
  private hooks: Hooks = {
    hop: (b) => { const p = this.pred; this.buf.atk = 0; this.hopFx(p.x, p.y, p.z, b, true); },
    heave: () => { const e = this.my; if (e) this.heave(e); this.buf.atk = 0; },
    attack: () => { const e = this.my; if (!e) return; e.atkT = 0; const a = ANIMALS[e.info.animal].atk; let ends: number[] | undefined; if (a.kind === 'ray') { ends = []; const o = aimOrigin(this.pred, this.space); for (let i = 0; i < a.pellets!; i++) { const d = dirOf(this.pred.yaw + (Math.random() + Math.random() - 1) * a.spread! * 1.4, this.pred.pitch + (Math.random() + Math.random() - 1) * a.spread! * 1.4); let L = this.space.ray(o, d, a.range); for (const q of this.ents.values()) if (q.info.team !== this.team && q.seen && q.f & F.alive) { const u = raySphere(o, d, L, q.pose.x, q.pose.y + ANIMALS[q.info.animal].h * 0.6, q.pose.z, ANIMALS[q.info.animal].r + 0.15); if (u >= 0) L = u; } ends.push(o.x + d.x * L, o.y + d.y * L, o.z + d.z * L); } } this.attackFx(e, ends); this.kick = Math.max(this.kick, a.kind === 'melee' ? 0.16 : 0.12); this.buf.atk = 0; },
    cast: (s) => { this.buf.ab.fill(0); const e = this.my; if (!e) return; e.castT = 0; const p = this.pred; if (s === 4) return; this.castFx(ANIMALS[p.animal].ab[s].id, p.x, p.y, p.z, p.yaw, p.pitch, e); if (s === 1) this.kick = Math.max(this.kick, 0.8); },
    land: (v) => { if (v > 5) { this.audio.play('land', null, 0.4); this.fx.dust(this.pred.x, this.pred.y, this.pred.z, 8); this.fx.shake = Math.max(this.fx.shake, Math.min(0.2, v * 0.012)); } }, jump: () => this.audio.play('jump', null, 0.4),
  };
  // ------------------------------------------------------------ kadras
  /** Suderinimo su serveriu paklaidos (m) – bandymams. */
  fixes: number[] = []; lesson: number[] | null = null; freeCam: number[] | null = null; took = new Map<string, { by: number; how: string; n: number; c: number }>(); private last3: number[][] = []; joltDeg = 0;
  frame(dt: number) {
    if (this.fall) this.fall.t += dt;
    this.time += dt; this.acc = Math.min(this.acc + dt, 0.25); const me = this.my, alive = !!me && !!(me.f & F.alive); this.renderTick = performance.now() / 1000 * TICK + this.off - this.interp;
    while (this.acc >= DT) { this.acc -= DT; const c = this.ctl.sample(); if (!me) continue; c.b = this.buffer(c.b); const i: Input = { seq: ++Game.SEQ, ...c, rt: this.renderTick }; if (alive) { stepBody(this.pred, i, this.env, DT, this.hooks); this.pending.push(i); if (this.pending.length > 120) this.pending.shift(); } this.last3.push([i.seq, i.b, i.mx, i.mz, +i.yaw.toFixed(5), +i.pitch.toFixed(5), +this.renderTick.toFixed(2)]); if (this.last3.length > (this.net.local ? 1 : 3)) this.last3.shift(); this.net.send({ t: 'i', i: this.last3 }); }
    this.err.multiplyScalar(Math.exp(-dt * 14)); this.corr *= Math.exp(-dt * 0.6);
    // tarp žingsnių padėtį pratęsiame ta pačia fizika – jokio papildomo vėlavimo
    let P = this.pred; if (alive) { P = { ...this.pred, cd: [...this.pred.cd] }; if (this.acc > 0.001) stepBody(P, { seq: 0, b: this.lastHeld(), mx: this.held().mx, mz: this.held().mz, yaw: this.ctl.yaw, pitch: this.ctl.pitch }, this.env, this.acc); }
    for (const e of this.ents.values()) this.entity(e, dt, P, alive);
    this.ambient(dt); this.eggView(dt); this.fx.update(dt, this.map.theme); this.guide.update(dt, alive); this.camera(dt, P, alive); this.view.update(this.time, this.cam.position);
    this.hitT += dt; for (const d of this.dmgDir) d.t += dt; this.dmgDir = this.dmgDir.filter((d) => d.t < 1); for (const n of this.nums) n.t += dt; this.nums = this.nums.filter((n) => n.t < 0.6); for (const m of this.marks) m.t += dt; this.marks = this.marks.filter((m) => m.t < 6);
    if (me) { const r = this.pred.ult >= this.pred.ultMax; if (r && !this.wasUlt && alive) this.audio.play('ultReady', null); this.wasUlt = r; }
  }
  /** 120 ms įvesties buferis: per anksti paspaustas veiksmas įvyksta pirmu galimu momentu. */
  private buffer(b: number) {
    const AB = [B.q, B.e, B.c, B.x], P = this.pred, dn = b & ~this.lastB; this.lastB = b; if (dn & B.atk) this.buf.atk = 0.12; else if (this.buf.atk > 0) { this.buf.atk -= DT; b |= B.atk; }
    AB.forEach((q, i) => { if (dn & q) this.buf.ab[i] = 0.12; else if (this.buf.ab[i] > 0) { this.buf.ab[i] -= DT; if (P.burrow <= 0 && P.prevB & q) b &= ~q; else if (P.burrow <= 0) b |= q; } }); return b;
  }
  private held() { const c = this.ctl; return c.enabled ? { mx: (c.has('fwd') ? 1 : 0) - (c.has('back') ? 1 : 0), mz: (c.has('right') ? 1 : 0) - (c.has('left') ? 1 : 0) } : { mx: 0, mz: 0 }; }
  private lastHeld() { return this.pred.prevB & (1 | 128); }
  private entity(e: Ent, dt: number, P: Body, alive: boolean) {
    const p = e.pose, self = e.info.id === this.me, a = ANIMALS[e.info.animal]; e.atkT += dt; e.castT += dt; e.hurtT += dt; if (e.hold > 0) { const s = Math.min(dt, e.hold); e.hold -= s; e.lag += s; } const lag0 = e.lag; if (e.hold <= 0) e.lag = Math.max(0, e.lag - dt); const adt = e.hold > 0 ? 0.0001 : dt + lag0 - e.lag; e.flash = e.flash > 0.5 ? e.flash - dt * 10 : Math.max(0, e.flash - dt * 14); if (e.deadT >= 0) e.deadT += dt; let vx = 0, vz = 0, f = e.f;
    if (self && alive) { p.x = P.x + this.err.x; p.y = P.y + this.err.y; p.z = P.z + this.err.z; p.yaw = P.yaw; p.pitch = P.pitch; vx = P.vx; vz = P.vz; p.vy = P.vy; p.ground = P.ground; p.climb = P.climb; p.glide = P.glide; p.dash = P.dash > 0; p.roll = P.roll > 0; p.burrow = P.burrow > 0; p.hop = P.hop > 0; p.brace = P.brace > 0; p.rear = P.rear > 0; e.seen = true; }
    else if (e.buf.length) {
      const T = this.renderTick - e.lag * TICK, B = e.buf; let i = B.length - 1; while (i > 0 && B[i].k > T) i--; const A = B[i], C = B[Math.min(B.length - 1, i + 1)], u = C.k > A.k ? clamp((T - A.k) / (C.k - A.k), 0, 1) : 0, x = A.a, y = C.a; const far = Math.hypot(x[2] - y[2], x[4] - y[4]) > 4, w = far ? (u > 0.5 ? 1 : 0) : u;
      p.x = lerp(x[2], y[2], w); p.y = lerp(x[3], y[3], w); p.z = lerp(x[4], y[4], w); p.yaw = lerpA(x[5], y[5], w); p.pitch = lerp(x[6], y[6], w); vx = lerp(x[7], y[7], w); p.vy = lerp(x[8], y[8], w); vz = lerp(x[9], y[9], w); f = u > 0.5 ? y[1] : x[1];
      p.ground = !!(f & F.ground); p.climb = !!(f & F.climb); p.glide = !!(f & F.glide); p.dash = !!(f & F.dash); p.roll = !!(f & F.roll); p.burrow = !!(f & F.burrow); p.rear = !!(f & F.rear); p.hop = !!(f & F.hop); p.brace = !!(f & F.brace);
    }
    p.stun = !!(e.f & F.stun); p.use = !!(e.f & F.use); p.coil = !!(e.f & F.coil); p.dead = e.f & F.alive ? -1 : e.deadT < 0 ? 9 : e.deadT; p.atk = e.atkT < 0 ? e.atkT : Math.max(0, e.atkT - e.lag); p.cast = Math.max(0, e.castT - e.lag);
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw); p.fwd = vx * c + vz * s; p.side = -vx * s + vz * c;
    const m = e.am.mat; let al = 1; const inv = !!(e.f & (F.invis | F.camo)); if (inv) al = self ? 0.4 : e.info.team === this.team ? 0.4 : 0.09; e.alpha = lerp(e.alpha, al, 1 - Math.exp(-dt * 8)); let A = e.alpha; if (self && alive) { const d = this.cam.position.distanceTo(this.pubPos); A *= clamp((d - 1.15) / 0.9, 0.06, 1); }
    const tr = A < 0.97; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = A; m.depthWrite = A > 0.5; e.am.mesh.castShadow = A > 0.35;
    let hotA = 0; if (!self && e.info.team !== this.team) { const w = a.atk.wind ?? 0, hot = w >= 0.2 && e.atkT < 0; m.u.rim.value.set(hot ? '#ffd84a' : settings.enemy); m.u.rimP.value = hot ? 5 : 1.25; hotA = hot ? 0.45 + 0.35 * clamp(1 + e.atkT / w, 0, 1) : 0; } // sunkaus priešo užmojis – ryškiausias dalykas ekrane
    m.u.flash.value = !settings.flash ? 0 : e.flash > 0.5 ? 0.95 : e.flash * 0.9; const cold = e.f & F.slow, poi = e.f & F.poison, gu = e.f & F.guard; m.u.tintA.value = lerp(m.u.tintA.value, gu ? 0.3 : poi ? 0.35 : cold ? 0.25 : 0, 0.15); if (gu || poi || cold) m.u.tint.value.setHex(gu ? 0xffc04a : poi ? 0x8ed13a : 0x8fd8ff); if (hotA) { m.u.tint.value.setHex(0xff5a12); m.u.tintA.value = hotA; }
    const vis = e.seen || (e.deadT >= 0 && e.deadT < 1); if (vis) e.anim.update(p, adt); if (e.tellT > 0) { e.tellT -= dt; const u = Math.min(1, (1.1 - e.tellT) * 2.2); e.am.root.rotateZ(u * 0.62); e.am.root.position.y += u * 0.55; } e.am.root.visible = vis && e.am.root.visible; if (vis && !(p.dead > 0.9)) e.am.root.visible = true;
    if (!vis || p.dead >= 0) return;
    // žingsniai, dulkės ir pėdsakai
    const sp = Math.hypot(vx, vz); if (p.ground && !p.burrow) { e.stepD += sp * dt; const L = a.snake ? 2.2 : a.r > 0.7 ? 1.7 : 1.25; if (e.stepD > L) { e.stepD = 0; const w = this.map.water.some((q) => p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1); if (sp > a.speed * 0.55) { this.audio.play(w ? 'splash' : a.snake ? 'slither' : a.r > 0.7 ? 'stepBig' : 'step', self ? null : p, self ? 0.32 : 1); if (w) this.fx.burst(p.x, 0.2, p.z, 8, { color: 0xdff6f6, sp: 2.5, up: 2.5, grav: 9, size: 0.14, life: 0.5 }); else this.fx.dust(p.x - c * a.r, p.y, p.z - s * a.r, sp > 7 ? 4 : 2, this.map.theme === 'ice' ? 0xffffff : this.map.theme === 'jungle' ? 0xb0a070 : 0xe2cfa2, 0.8); } } }
    if (p.glide || (!p.ground && e.info.animal === 'eagle' && p.vy > 1)) { this.stepT += dt; if (this.stepT > 0.3) { this.stepT = 0; if (p.vy > 1) this.audio.play('flap', self ? null : p, 0.6); } }
    if (p.burrow && Math.random() < 0.7) this.fx.burst(p.x, 0.15, p.z, 2, { colors: [0x6b4a30, 0x9a7048], kind: K.leaf, sp: 2, up: 3, grav: 12, size: 0.3, life: 0.6, spread: 0.4 });
    if (p.dash && Math.random() < 0.8) this.fx.p.add({ x: p.x + (Math.random() - 0.5) * 0.6, y: p.y + 0.3 + Math.random() * a.h * 0.8, z: p.z + (Math.random() - 0.5) * 0.6, vx: vx * 0.12, vz: vz * 0.12, size: 0.5, grow: 0.4, a: 0.35, color: 0xffffff, kind: K.smoke, life: 0.35 });
    if (e.f & F.ult && Math.random() < 0.35) this.fx.p.add({ x: p.x + (Math.random() - 0.5) * a.r * 2, y: p.y + Math.random() * a.h, z: p.z + (Math.random() - 0.5) * a.r * 2, vy: 1.6, size: 0.24, color: 0xffb52e, kind: K.star, add: 1, life: 0.6 });
    if (e.f & F.stun && Math.random() < 0.3) { const w = this.time * 6 + Math.random(); this.fx.p.add({ x: p.x + Math.cos(w) * 0.5, y: p.y + a.h + 0.5, z: p.z + Math.sin(w) * 0.5, size: 0.24, color: 0xffe45c, kind: K.star, life: 0.4, add: 0.6 }); }
    if (poi && Math.random() < 0.15) this.fx.p.add({ x: p.x + (Math.random() - 0.5) * 0.6, y: p.y + a.h, z: p.z, vy: 1, size: 0.16, color: 0xa6e03a, life: 0.6 });
  }
  private ambient(dt: number) { const c = this.cam.position, th = this.map.theme; if (Math.random() < dt * (th === 'ice' ? 50 : 9) * this.fx.p.density) this.fx.p.add({ x: c.x + (Math.random() - 0.5) * 26, y: c.y + (th === 'ice' ? 4 : Math.random() * 3), z: c.z + (Math.random() - 0.5) * 26, vx: 0.8 + Math.random(), vy: th === 'ice' ? -1.6 : (Math.random() - 0.4) * 0.3, vz: Math.random() * 0.6, size: th === 'ice' ? 0.09 : 0.055, color: th === 'jungle' ? 0xe8ff9a : 0xffffff, a: 0.75, life: 4, add: th === 'ice' ? 0 : 0.5 }); }
  private eggView(dt: number) {
    const e = this.hud.egg, g = this.eggMesh; g.visible = this.mode === 'classic' && e.st !== 'done' && e.st !== 'none' && (e.st !== 'carried' || !!this.ents.get(e.by)?.seen); if (!g.visible) return; const placed = e.st === 'placed';
    if (e.st === 'carried') { const q = this.ents.get(e.by)!; g.position.set(q.pose.x - Math.cos(q.pose.yaw) * 0.15, q.pose.y + ANIMALS[q.info.animal].h * q.am.model.scale + (q.info.animal === 'cobra' && q.pose.rear ? 1.1 : 0.35), q.pose.z - Math.sin(q.pose.yaw) * 0.15); g.scale.setScalar(0.42); if (q.info.id === this.me) g.visible = false; } else { g.position.set(e.x, e.y + 0.52, e.z); g.scale.setScalar(1); }
    const u = placed ? clamp(e.warm[e.team] / RULES.warm, 0, 1) : 0, pu = placed ? Math.sin(this.time * (3 + u * 16)) * 0.5 + 0.5 : Math.sin(this.time * 3) * 0.5 + 0.5; ((g.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 + pu * (0.5 + u * 1.6); g.children[1].scale.setScalar(1 + pu * (0.25 + u * 0.8)); g.rotation.y += dt * 0.8; if (placed) g.position.x += Math.sin(this.time * 40) * 0.02 * u;
    if (placed) { const left = RULES.warm - e.warm[e.team], s = left < 4 ? 0.25 : left < 11 ? 0.5 : 1, k = Math.floor(left / s); ((g.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setHex(e.team === this.team ? 0x45d6c4 : 0xff5a3c); if (k !== this.tickSec) { this.tickSec = k; this.audio.play('eggTick', { x: e.x, y: e.y, z: e.z }, 1.6); } if (Math.random() < 0.3) this.fx.p.add({ x: e.x + (Math.random() - 0.5), y: e.y + 0.3, z: e.z + (Math.random() - 0.5), vy: 1.4, size: 0.2, color: 0xffb03a, kind: K.star, add: 1, life: 0.9 }); } else ((g.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setHex(0xffa030);
  }
  spectList() { return [...this.ents.values()].filter((e) => e.info.team === this.team && e.f & F.alive && e.info.id !== this.me); }
  nextSpect() { const L = this.spectList(); if (!L.length) return; const i = L.findIndex((e) => e.info.id === this.spect); this.spect = L[(i + 1) % L.length].info.id; this.camY = NaN; }
  private camera(dt: number, P: Body, alive: boolean) {
    let o: { x: number; y: number; z: number }, yaw = this.ctl.yaw, pitch = this.ctl.pitch, D = 3.5; const me = this.my;
    if (alive || !me) { const a = ANIMALS[P.animal]; o = aimOrigin({ ...P, yaw, pitch }, this.space); o.x += this.err.x; o.y += this.err.y; o.z += this.err.z; D = CAM[P.animal].d; if (P.roll > 0 || P.dash > 0) D += 0.5; this.pubPos.set(P.x, P.y + a.h * 0.5, P.z); }
    else { let q = this.ents.get(this.spect); if ((!q || !(q.f & F.alive)) && me.deadT > 3) { this.spect = this.spectList()[0]?.info.id ?? -1; q = this.ents.get(this.spect); } const w = q && q.f & F.alive ? q : me, sl = this.fall && this.fall.t < 3 ? this.ents.get(this.fall.by) : null; if (w === me && sl && sl !== me && sl.cur.length) { const y = yawTo(sl.pose.x - me.pose.x, sl.pose.z - me.pose.z); this.camYaw = lerpA(Number.isNaN(this.camYaw) ? y : this.camYaw, y, 1 - Math.exp(-dt * 7)); yaw = this.camYaw; pitch = -0.1; } if (w !== me) { yaw = w.pose.yaw; pitch = w.pose.pitch * 0.6 - 0.12; } o = { x: w.pose.x, y: w.pose.y + ANIMALS[w.info.animal].eye + 0.35, z: w.pose.z }; D = 4.6; this.pubPos.set(0, -99, 0); }
    if (Number.isNaN(this.camY)) this.camY = o.y; this.camY = lerp(this.camY, o.y, 1 - Math.exp(-dt * 22)); if (Math.abs(this.camY - o.y) > 1.2) this.camY = o.y - Math.sign(o.y - this.camY) * 1.2; const oy = this.camY;
    const d = dirOf(yaw, pitch), hit = this.space.ray({ x: o.x, y: oy, z: o.z }, { x: -d.x, y: -d.y, z: -d.z }, D + 0.3) - 0.3; const L = Math.max(0.25, Math.min(D, hit)); this.camL = L < this.camL ? L : lerp(this.camL, L, 1 - Math.exp(-dt * 9)); const K1 = this.camL; this.camPos.set(o.x - d.x * K1, Math.max(0.18, oy - d.y * K1), o.z - d.z * K1);
    // ankštumoje (kamera prispausta arba priekyje siena) pakylame ir pažvelgiame žemyn; taikiklis lieka ant to paties taško
    let T = this.space.ray({ x: o.x, y: oy, z: o.z }, d, 30); for (const q of this.ents.values()) if (q.info.id !== this.me && q.seen && q.f & F.alive) { const u = raySphere({ x: o.x, y: oy, z: o.z }, d, T, q.pose.x, q.pose.y + ANIMALS[q.info.animal].h * 0.6, q.pose.z, ANIMALS[q.info.animal].r + 0.2); if (u >= 0) T = u; }
    this.aimT = lerp(this.aimT, Math.max(1.2, T), 1 - Math.exp(-dt * 12)); const tight = alive ? clamp(Math.max(1.15 - K1 / D, 1 - T / 3.2), 0, 1) : 0, up = tight > 0.02 ? Math.max(0, this.space.ray(this.camPos, { x: 0, y: 1, z: 0 }, 2) - 0.25) : 2;
    this.lift = lerp(this.lift, Math.min(up, tight * 1.45), 1 - Math.exp(-dt * 5)); this.camPos.y += this.lift; pitch -= Math.min(0.75, Math.atan2(this.lift, this.aimT + K1));
    // purtymas = traumos kvadratas, tik posūkiai; kartu su smūgiais ne daugiau kaip 2,5°
    const tr = this.fx.shake * this.fx.shake * 2.2, t = this.time * 38; let jy = Math.sin(t * 1.3) * tr, jp = Math.sin(t * 1.7 + 2) * tr, jr = Math.sin(t) * tr * 0.6, back = 0;
    for (const j of this.jolts) { j.t += dt; const u = j.t < 0.04 ? j.t / 0.04 : Math.max(0, 1 - (j.t - 0.04) / 0.25) ** 2; jy += j.y * u; jp += j.p * u; jr += j.r * u; back += j.back * u; } this.jolts = this.jolts.filter((j) => j.t < 0.29);
    const jl = Math.hypot(jy, jp), jk = ((jl > 2.5 ? 2.5 / jl : 1) * settings.shake * Math.PI) / 180, dj = dirOf(yaw + jy * jk, pitch + jp * jk); this.joltDeg = Math.min(2.5, jl) * settings.shake; back = Math.min(0.06, back) * settings.shake;
    this.cam.position.copy(this.camPos); this.cam.position.x += d.x * back; this.cam.position.y += d.y * back; this.cam.position.z += d.z * back; this.cam.lookAt(this.cam.position.x + dj.x, this.cam.position.y + dj.y, this.cam.position.z + dj.z); this.cam.rotateZ(clamp(jr, -2, 2) * jk);
    this.kick = Math.max(0, this.kick - dt * 5); const sp = alive ? Math.hypot(P.vx, P.vz) : 0; this.fov = lerp(this.fov, settings.fov + (alive ? CAM[P.animal].fov : 0) + clamp((sp - 6) * 1.6, 0, 12), 1 - Math.exp(-dt * 8)); const fv = this.fov - this.kick * 2.4 * settings.shake; if (Math.abs(this.cam.fov - fv) > 0.02) { this.cam.fov = fv; this.cam.updateProjectionMatrix(); }
    if (this.freeCam) { const [x, y, z, a, b] = this.freeCam, v = dirOf(a, b); this.cam.position.set(x, y, z); this.cam.up.set(0, 1, 0); if (b < -1.5) this.cam.up.set(0, 0, -1); this.cam.lookAt(x + v.x, y + v.y, z + v.z); }
    this.audio.listen(this.cam.position.x, this.cam.position.y, this.cam.position.z, yaw);
  }
}
