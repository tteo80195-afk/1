import { ANIMALS, DROPS, ENERGY, ITEMS, type AnimalId, type DmgType, BRACE } from './animals.ts';
import { Space, type Solid } from './collision.ts';
import { MAPS, type MapDef } from './maps/index.ts';
import type { Rect, Site } from './maps/builder.ts';
import { hypot, clamp, d3, dirOf, dist2, DT, raySphere, rng, TICK, ticks, wrap, type Rng, type V3 } from './math.ts';
import { aimOrigin, bodyHeight, newBody, stepBody, type Body, type Env, type Hooks, type Input } from './movement.ts';

export type Mode = 'classic' | 'quick' | 'range';
export type Phase = 'buy' | 'live' | 'post' | 'end';
export interface Player extends Body {
  id: number; name: string; team: 0 | 1; bot: boolean; skin: number; on: boolean;
  alive: boolean; hp: number; armor: number; tmpArmor: number; tmpT: number;
  blindT: number; revealT: number; poisonT: number; poisonDps: number; poisonBy: number;
  invisT: number; redT: number; redA: number; weakT: number; weakA: number;
  coilBy: number; coilTo: number; coilT: number; coilDmg: number;
  drops: number; it: [number, number, number]; prev: [number, number, number]; maxHp: number; hurtT: number; // hurtT – laikas nuo paskutinės žalos
  k: number; d: number; a: number; dmgDone: number; plants: number; steals: number;
  useT: number; swingK: number; respawn: number; shotT: number; noise: number;
  next?: { a: AnimalId; skin: number }; dashHit: number[]; sph: number[]; trail: V3[]; hist: Float32Array; hurt: Map<number, number>; hurtBy: Map<number, number>;
  rt: number; // kurią serverio akimirką matė žaidėjas (delsos kompensacija)
  tookTotal: number;
}
/** Iš toli pagrindinis puolimas silpsta: ties nuotolio riba lieka 38 % žalos. */
export const falloff = (a: { falloff?: number; range: number }, d: number) => (!a.falloff || d <= a.falloff ? 1 : Math.max(0.38, 1 - (0.62 * (d - a.falloff)) / Math.max(0.1, a.range - a.falloff)));
export interface Proj { id: number; kind: string; by: number; team: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; grav: number; r: number; life: number; dmg: number; hit?: number[] }
export interface Zone { id: number; kind: string; by: number; team: number; x: number; y: number; z: number; r: number; t: number; dur: number; yaw: number; hp: number; arm?: number; solid?: Solid; hit?: number[] }
/** none – dar neatsirado. warm – kiek sekundžių kiekviena komanda jau šildė. */
export interface Egg { st: 'none' | 'carried' | 'ground' | 'placed' | 'done'; by: number; team: number; warm: [number, number]; x: number; y: number; z: number; t: number; site: string }
export type Ev = { k: string; [x: string]: unknown };

export const RULES = { prep: 15, firstPrep: 20, live: 90, eggAt: 10, pick: 1, place: 2, loot: 3, warm: 20, nest: 4, over: 20, drain: 0.03, post: 5, win: 7, quickTime: 420, quickRespawn: 4 };
export const REWIND = 0.15; // delsos kompensacijos riba (s)
const HIST = 40, HW = 14;

export interface WorldOpts { map: string; mode?: Mode; seed?: number; win?: number; buyTime?: number; history?: boolean }

export class World {
  /** Kiek botų žalos gauna žmogus (lengvame lygyje mažiau). */
  mercy = 1;
  map: MapDef; space: Space; env: Env; mode: Mode; rnd: Rng;
  tick = 0; players: Player[] = []; byId = new Map<number, Player>();
  proj: Proj[] = []; zones: Zone[] = []; ev: Ev[] = [];
  egg: Egg = { st: 'none', by: -1, team: -1, warm: [0, 0], x: 0, y: 0, z: 0, t: 0, site: '' }; over = false;
  phase: Phase = 'buy'; timer = 0; round = 0; score: [number, number] = [0, 0]; 
  lossStreak: [number, number] = [0, 0]; winner = -1; win: number;
  cap: { own: number; prog: number; pts: [number, number] } = { own: -1, prog: 0, pts: [0, 0] };
  broken = 0; nextId = 1; buyTime: number; history: boolean;
  seen = new Uint8Array(0); teamSees: [Set<number>, Set<number>] = [new Set(), new Set()];
  breakIdx = new Map<number, number>();
  roundLog: { win: number; why: string }[] = [];

  constructor(o: WorldOpts) {
    this.map = MAPS[o.map]();
    this.space = new Space(this.map.solids, this.map.sx, this.map.sz, this.map.pits);
    this.mode = o.mode ?? 'classic';
    this.rnd = rng(o.seed ?? 1);
    this.win = o.win ?? RULES.win;
    this.buyTime = o.buyTime ?? -1;
    this.history = o.history ?? true;
    this.env = { space: this.space, map: this.map, freeze: true };
    let k = 0;
    for (const s of this.map.solids) if (s.kind === 'break') this.breakIdx.set(s.id, k++);
  }

  // ------------------------------------------------------------ žaidėjai
  add(id: number, name: string, team: 0 | 1, animal: AnimalId, skin = 0, bot = false) {
    const p: Player = {
      ...newBody(animal), id, name, team, bot, skin, on: true, alive: false, hp: 0, armor: 0, tmpArmor: 0, tmpT: 0,
      blindT: 0, revealT: 0, poisonT: 0, poisonDps: 0, poisonBy: -1, invisT: 0, redT: 0, redA: 0, weakT: 0, weakA: 0,
      coilBy: -1, coilTo: -1, coilT: 0, coilDmg: 0, drops: DROPS.start, it: [0, 0, 0], prev: [0, 0, 0], maxHp: 0, hurtT: 99,
      k: 0, d: 0, a: 0, dmgDone: 0, plants: 0, steals: 0, swingK: -1, useT: 0, respawn: 0, shotT: 0, noise: 0,
      dashHit: [], sph: [], trail: [], hist: this.history ? new Float32Array(HIST * HW) : new Float32Array(0), hurt: new Map(), hurtBy: new Map(), rt: 0, tookTotal: 0,
    };
    this.players.push(p); this.byId.set(id, p);
    this.seen = new Uint8Array(4096);
    return p;
  }
  remove(id: number) {
    const p = this.byId.get(id); if (!p) return;
    if (this.egg.by === id && this.egg.st === 'carried') this.dropEgg(p);
    this.players = this.players.filter((q) => q.id !== id); this.byId.delete(id);
  }
  get(id: number) { return this.byId.get(id); }
  enemies(t: number) { return this.players.filter((p) => p.alive && p.team !== t); }

  /** Pamoka: raundų taisyklės išjungtos, viską veda scenarijus. */
  script = false; recast = false;
  start() {
    if (this.mode === 'classic') this.newRound(true);
    else {
      this.phase = 'live'; this.timer = this.mode === 'range' ? 1e9 : RULES.quickTime; this.env.freeze = false; this.space.barriers = false;
      this.players.forEach((p) => this.spawn(p));
    }
  }

  private newRound(first = false) {
    this.round++;
    this.phase = 'buy'; this.over = false;
    this.timer = this.buyTime >= 0 ? this.buyTime : first ? RULES.firstPrep : RULES.prep;
    this.env.freeze = true; this.space.barriers = true;
    this.proj = []; for (const z of this.zones) this.endZone(z); this.zones = []; this.space.dyn = [];
    for (const s of this.map.solids) if (s.kind === 'break') { s.dead = false; s.hp = s.maxHp; }
    this.broken = 0; this.scent = [];
    const c = this.map.centre; this.egg = { st: 'none', by: -1, team: -1, warm: [0, 0], x: c.x, y: c.y, z: c.z, t: RULES.eggAt, site: '' };
    for (const p of this.players) this.spawn(p);
    this.ev.push({ k: 'round', n: this.round });
  }
  /** Priedų poveikis kūnui. */
  private equip(p: Player) {
    const m = ANIMALS[p.animal].hp * (p.it[0] === 1 ? 1.12 : 1), f = p.maxHp ? p.hp / p.maxHp : 1;
    p.maxHp = m; p.hp = m * f; p.armor = p.it[0] === 2 ? 25 : 0; p.cdm = p.it[2] === 1 ? 0.9 : 1;
  }

  /** Keičiant gyvūną ankstesnio gyvūno zonos ir šūviai dingsta. */
  clearOf(p: Player) { for (const z of this.zones) if (z.by === p.id) this.endZone(z); this.zones = this.zones.filter((z) => z.by !== p.id); this.proj = this.proj.filter((q) => q.by !== p.id); }
  spawn(p: Player) {
    if (p.next) { if (p.next.a !== p.animal) { this.clearOf(p); p.animal = p.next.a; p.ult = 0; } p.skin = p.next.skin; p.next = undefined; this.recast = true; }
    const a = ANIMALS[p.animal], keep = p.alive && this.mode === 'classic';
    const side = p.team;
    const s: Rect = this.map.spawns[side];
    const mates = this.players.filter((q) => q.team === p.team), i = mates.indexOf(p);
    const fresh = newBody(p.animal), ult = p.ult;
    Object.assign(p, fresh);
    p.ult = ult;
    const fr = i % 2 ? 0.92 : 0.6; p.x = s.x0 + 1 + (s.x1 - s.x0 - 2) * (side === 0 ? fr : 1 - fr); { const f = (i + 0.5) / Math.max(1, mates.length); p.z = s.z0 + 1 + (s.z1 - s.z0 - 2) * (side ? 1 - f : f); }
    if (this.mode !== 'classic') { p.x += (this.rnd() - 0.5) * 2; p.z += (this.rnd() - 0.5) * 2; }
    p.y = 0; p.yaw = side === 0 ? 0 : Math.PI; p.ground = true;
    if (!keep) p.it = [0, 0, 0];
    p.prev = [...p.it]; p.maxHp = 0; p.alive = true; p.hp = a.hp; this.equip(p); p.hp = p.maxHp; if (this.mode === 'quick') p.armor = 25;
    p.hurtT = 99; p.tmpArmor = p.tmpT = p.blindT = p.revealT = p.poisonT = p.invisT = p.redT = p.weakT = 0;
    p.coilBy = p.coilTo = -1; p.coilT = 0; p.useT = 0; p.hurt.clear(); p.hurtBy.clear(); p.shotT = 0; p.noise = 0; p.dashHit = [];
    p.trail = [];
    if (a.snake) for (let k = 0; k < 4; k++) p.trail.push({ x: p.x - Math.cos(p.yaw) * (k + 1) * a.snake * 0.22, y: p.y, z: p.z - Math.sin(p.yaw) * (k + 1) * a.snake * 0.22 });
    this.spheres(p);
    if (this.history) for (let k = 0; k < HIST; k++) this.record(p, this.tick - k);
    this.ev.push({ k: 'spawn', id: p.id });
  }

  // ------------------------------------------------------------ priedai
  /** Kiek lašų kainuotų priedas dabar (atgautas šio raundo pirkinys įskaitomas). */
  costOf(p: Player, id: string) {
    const i = ITEMS.find((q) => q.id === id); if (!i) return NaN;
    const now = p.it[i.slot], refund = now && now !== p.prev[i.slot] ? ITEMS.find((q) => q.slot === i.slot && q.lvl === now)!.cost : 0;
    return i.cost - refund;
  }
  canBuy(p: Player, id: string) {
    const i = ITEMS.find((q) => q.id === id);
    return !!i && this.phase === 'buy' && this.mode === 'classic' && p.alive && p.it[i.slot] !== i.lvl && p.drops >= this.costOf(p, id);
  }
  buy(p: Player, id: string) {
    if (!this.canBuy(p, id)) return false;
    const i = ITEMS.find((q) => q.id === id)!; p.drops -= this.costOf(p, id); p.it[i.slot] = i.lvl; this.equip(p); return true;
  }
  /** Grąžina šio raundo pirkinį. */
  sell(p: Player, id: string) {
    const i = ITEMS.find((q) => q.id === id);
    if (!i || this.phase !== 'buy' || p.it[i.slot] !== i.lvl || p.prev[i.slot] === i.lvl) return false;
    p.drops += i.cost; p.it[i.slot] = p.prev[i.slot]; this.equip(p); return true;
  }
  /** Dovana komandos draugui: priedas iš savo lašų. */
  gift(p: Player, to: Player, id: string) {
    const i = ITEMS.find((q) => q.id === id);
    if (!i || p === to || p.team !== to.team || !to.alive || this.phase !== 'buy' || this.mode !== 'classic' || p.drops < i.cost || to.it[i.slot] >= i.lvl) return false;
    const old = to.it[i.slot] !== to.prev[i.slot] ? ITEMS.find((q) => q.slot === i.slot && q.lvl === to.it[i.slot]) : undefined; if (old) to.drops += old.cost; // šį raundą pirktą silpnesnį priedą grąžiname
    p.drops -= i.cost; to.it[i.slot] = i.lvl; to.prev[i.slot] = i.lvl; this.equip(to); this.ev.push({ k: 'gift', id: p.id, to: to.id, it: id }); return true;
  }
  /** „Pirk už mane“: protingas rinkinys pagal gyvūną. */
  autoBuy(p: Player) {
    const a = ANIMALS[p.animal], front = a.ai.far < 4;
    const want = front ? ['sarvas', 'nagai', 'kraujas', 'oda'] : ['kraujas', 'nagai', 'sarvas', 'oda'];
    let n = 0; for (const id of want) { const i = ITEMS.find((q) => q.id === id)!; if (p.it[i.slot] < i.lvl && !(p.it[i.slot] && i.lvl === 1) && this.buy(p, id)) n++; }
    return n;
  }
  private gain(p: Player, n: number) { p.ult = Math.min(p.ultMax, p.ult + n); }

  // ------------------------------------------------------------ įvestis
  input(p: Player, i: Input) {
    if (!p.alive || this.phase === 'end') { p.yaw = i.yaw; p.pitch = i.pitch; return; }
    p.rt = i.rt ?? this.tick;
    p.rt = clamp(p.rt, this.tick - REWIND * TICK, this.tick);
    const h: Hooks = { hop: (brace) => { if (!brace) this.sound(p, 'hop', 10); this.ev.push({ k: 'hop', id: p.id, b: brace ? 1 : 0 }); }, heave: () => { p.swingK = this.tick; p.useT = 0; if (p.invisT > 0) p.invisT = 0; this.ev.push({ k: 'heave', id: p.id }); }, attack: () => this.attack(p), cast: (s) => this.cast(p, s), land: (v) => { if (v > 5) this.sound(p, 'land', 12); }, jump: () => this.sound(p, 'jump', 10), crash: () => { this.ev.push({ k: 'fx', s: 'crash', id: p.id, x: p.x, y: p.y, z: p.z }); this.sound(p, 'boom', 24); } };
    p.carry = this.egg.st === 'carried' && this.egg.by === p.id;
    const od = p.dash;
    stepBody(p, i, this.env, DT, h);
    const sp = hypot(p.vx, p.vz);
    const a = ANIMALS[p.animal];
    p.noise = p.ground && sp > a.speed * 0.6 ? (a.snake ? 5 : a.r > 0.7 ? 20 : 13) : 0;
    if (a.snake) this.chain(p, a.snake);
    if (p.dash > 0 || od > 0 || p.roll > 0) this.dashTouch(p);
    this.spheres(p);
    this.use(p, i);
  }
  private chain(p: Player, len: number) {
    const seg = len * 0.22; let x = p.x, y = p.y, z = p.z;
    for (const t of p.trail) {
      const dx = t.x - x, dy = t.y - y, dz = t.z - z, d = hypot(dx, dy, dz) || 1;
      if (d > seg) { t.x = x + (dx / d) * seg; t.y = y + (dy / d) * seg; t.z = z + (dz / d) * seg; }
      if (d > seg * 6) { t.x = x; t.y = y; t.z = z; }
      x = t.x; y = t.y; z = t.z;
    }
  }

  // ------------------------------------------------------------ pataikymo sferos ir istorija
  private build(out: number[], animal: AnimalId, x: number, y: number, z: number, yaw: number, rear: boolean, roll: boolean, trail: ArrayLike<number> | null) {
    const a = ANIMALS[animal], c = Math.cos(yaw), s = Math.sin(yaw);
    out.length = 0;
    if (roll) { out.push(x, y + 0.5, z, 0.6, 0); return out; }
    const up = rear && a.rear ? a.rear * 0.55 : 0;
    for (const h of a.hit) out.push(x + c * h.f, y + h.y + (h.head ? up : up * 0.5), z + s * h.f, h.r, h.head ? 1 : 0);
    if (trail) for (let k = 0; k < 9; k += 3) out.push(trail[k], trail[k + 1] + 0.25, trail[k + 2], a.hit[1].r * 0.85, 0);
    return out;
  }
  private tb = new Float64Array(9);
  /** Kobra visada rodoma iškelta galva, tad ten turi būti ir pataikymo sfera. */
  private up(p: Player) { return !!ANIMALS[p.animal].rear && !p.climb; }
  spheres(p: Player) {
    let tr: Float64Array | null = null;
    if (p.trail.length && p.hop <= 0) { tr = this.tb; /* atšokdama gyvatė uodegą patraukia: skaičiuojama tik galva ir kaklas */ for (let k = 0; k < 3; k++) { tr[k * 3] = p.trail[k].x; tr[k * 3 + 1] = p.trail[k].y; tr[k * 3 + 2] = p.trail[k].z; } }
    if (p.burrow > 0) { p.sph.length = 0; return p.sph; }
    return this.build(p.sph, p.animal, p.x, p.y, p.z, p.yaw, this.up(p), p.roll > 0, tr);
  }
  private record(p: Player, t: number) {
    const o = (((t % HIST) + HIST) % HIST) * HW, h = p.hist;
    h[o] = p.x; h[o + 1] = p.y; h[o + 2] = p.z; h[o + 3] = p.yaw;
    h[o + 4] = p.burrow > 0 ? 3 : p.roll > 0 ? 2 : this.up(p) ? 1 : 0;
    for (let k = 0; k < 3 && k < p.trail.length; k++) { const q = p.hop > 0 ? p : p.trail[k]; h[o + 5 + k * 3] = q.x; h[o + 6 + k * 3] = q.y; h[o + 7 + k * 3] = q.z; }
  }
  private tmp: number[] = [];
  private tb2 = new Float64Array(9);
  /** Taikinio sferos tuo metu, kurį matė šaulys. */
  spheresAt(p: Player, t: number): number[] {
    if (!this.history || t >= this.tick - 0.01) return p.sph;
    const t0 = Math.floor(t), f = t - t0, H = p.hist;
    const a = (((t0 % HIST) + HIST) % HIST) * HW, b = ((((t0 + 1) % HIST) + HIST) % HIST) * HW;
    const st = H[a + 4]; if (st === 3) { this.tmp.length = 0; return this.tmp; }
    const L = (k: number) => H[a + k] + (H[b + k] - H[a + k]) * f;
    const yaw = H[a + 3] + wrap(H[b + 3] - H[a + 3]) * f;
    let tr: Float64Array | null = null;
    if (p.trail.length) { tr = this.tb2; for (let k = 0; k < 9; k++) tr[k] = L(5 + k); }
    return this.build(this.tmp, p.animal, L(0), L(1), L(2), yaw, st === 1, st === 2, tr);
  }
  /** Artimiausias priešas, kurį kerta spindulys. */
  rayHitPlayers(by: Player, o: V3, d: V3, L: number, rad = 0): { p: Player; t: number } | null {
    type H = { p: Player; t: number };
    let best = L, res = null as H | null;
    for (const q of this.players) {
      if (!q.alive || q.team === by.team) continue;
      const rx = q.x - o.x, rz = q.z - o.z;
      const along = rx * d.x + rz * d.z; if (along < -8 || along > L + 8) continue;
      const s = this.spheresAt(q, by.rt);
      for (let i = 0; i < s.length; i += 5) {
        const t = raySphere(o, d, best, s[i], s[i + 1], s[i + 2], s[i + 3] + rad);
        if (t >= 0 && t < best) { best = t; res = { p: q, t }; }
      }
    }
    return res;
  }

  // ------------------------------------------------------------ žala
  sound(p: { x: number; y: number; z: number; id?: number }, s: string, r: number) { this.ev.push({ k: 'snd', s, id: p.id ?? -1, x: p.x, y: p.y, z: p.z, r }); }

  damage(q: Player, n: number, type: DmgType, by: Player | null, o: { melee?: boolean; atk?: boolean; quiet?: boolean; how?: string } = {}) {
    if (!q.alive || q.burrow > 0 || this.phase === 'end' || (this.phase === 'buy' && this.mode === 'classic')) return 0;
    const a = ANIMALS[q.animal];
    let m = a.resist[type] ?? 1, back = false;
    if (by) {
      if (o.atk && by.it[1] === 1) m *= 1.08;
      if (by.weakT > 0) m *= 1 - by.weakA;
      if (by !== q && !o.quiet) { // iš nugaros skauda labiau visiems
        const al = wrap(Math.atan2(by.z - q.z, by.x - q.x) - q.yaw);
        if (Math.abs(al) > 2.1) { m *= a.back ?? 1.25; back = true; } else if (Math.abs(al) < 1.1) m *= a.front ?? 1;
      }
    }
    if (a.air && !q.ground && !q.climb) m *= a.air;
    if (q.redT > 0) m *= 1 - q.redA;
    if (q.dash > 0) m *= 0.6; // šuolio ar tarano metu sunkiau sužeisti
    if (q.brace > 0) m *= 1 - BRACE;
    if (q.roll > 0) m *= 1 - a.ab[1].v.red;
    if (by?.bot && !q.bot) m *= this.mercy;
    n *= m; q.hurtT = 0; if (n > 0 && q.useT > 0 && this.egg.st === 'placed') q.useT = 0; // žala pertraukia plėšimą
    let left = n;
    if (q.tmpArmor > 0) { const c = Math.min(q.tmpArmor, left); q.tmpArmor -= c; left -= c; }
    if (q.armor > 0 && left > 0) { const c = Math.min(q.armor, left); q.armor -= c; left -= c; }
    const real = Math.min(q.hp, left);
    q.hp -= left; q.tookTotal += n;
    if (q.coilTo !== -1) { q.coilDmg += n; if (q.coilDmg >= a.ab[1].v.brk) this.uncoil(q); }
    if (by && by !== q) {
      by.dmgDone += real; this.gain(by, n * ENERGY.dmg); q.hurt.set(by.id, this.tick); q.hurtBy.set(by.id, (q.hurtBy.get(by.id) ?? 0) + real);
      if (o.melee && by.animal === 'lion' && by.ultT > 0) by.hp = Math.min(by.maxHp, by.hp + n * ANIMALS.lion.ab[3].v.heal);
      if (o.melee && a.reflect && q.hp > 0) this.damage(by, a.reflect, 'quill', q, { how: 'reflect' });
    }
    this.ev.push({ k: 'dmg', to: q.id, by: by?.id ?? -1, n: Math.round(n * 10) / 10, head: back ? 1 : 0, x: q.x, y: q.y + bodyHeight(q), z: q.z, t: type, how: o.how ?? 'atk', dot: o.quiet ? 1 : 0, w: m > 1.12 ? 1 : 0 });
    if (q.hp <= 0.01) this.kill(q, by, o.how ?? 'atk', back);
    return n;
  }
  heal(q: Player, n: number) {
    const m = q.maxHp; if (!q.alive || q.hp >= m) return 0;
    const g = Math.min(n, m - q.hp); q.hp += g; return g;
  }
  private kill(q: Player, by: Player | null, how: string, head: boolean) { q.blindT = 0;
    q.alive = false; q.hp = 0; q.d++; q.useT = 0;
    if (q.coilTo !== -1) this.uncoil(q);
    if (q.coilBy !== -1) { const c = this.get(q.coilBy); if (c) this.uncoil(c); }
    const as: number[] = [];
    if (by && by !== q) {
      by.k++; this.gain(by, ENERGY.kill);
    }
    for (const [id, t] of q.hurt) if (id !== by?.id && this.tick - t < 8 * TICK) { const h = this.get(id); if (h && h.team !== q.team) { h.a++; this.gain(h, ENERGY.assist); as.push(id); } }
    if (this.egg.st === 'carried' && this.egg.by === q.id) this.dropEgg(q);
    q.respawn = this.mode === 'range' ? 2 : RULES.quickRespawn;
    const tot = [...q.hurtBy.values()].reduce((s, v) => s + v, 0);
    this.ev.push({ k: 'kill', id: q.id, by: by?.id ?? -1, how, n: Math.round(by ? q.hurtBy.get(by.id) ?? 0 : 0), tot: Math.round(tot), left: by ? Math.ceil(by.hp) : 0, head: head ? 1 : 0, as, x: q.x, y: q.y, z: q.z });
  }
  dropEgg(p: Player) {
    let { x, z } = p, y = this.space.floor(x, z, 0.3, p.y + 0.3); if (y < -1) ({ x, y, z } = this.map.centre); // iš bedugnės kiaušinis grįžta į centrą
    this.egg = { st: 'ground', by: -1, team: -1, warm: this.egg.warm, x, y, z, t: 0, site: '' };
    p.useT = 0; p.carry = false;
    this.ev.push({ k: 'egg', s: 'drop', x, y, z });
  }
  /** Nutupdo sklendantį: sulėtintas sparnais nebemojuoja, todėl krinta ir 1,5 s lieka ant žemės. */
  down(q: Player) { if (!ANIMALS[q.animal].glide || q.ground || q.ultT > 0) return; this.slow(q, 0.2, 1.5); q.dash = 0; q.glide = false; q.vy = Math.min(q.vy, -6); }
  slow(q: Player, amt: number, dur: number) { if (q.slowT <= 0 || amt >= q.slowA) { q.slowA = amt; q.slowT = Math.max(dur, 0); } }
  stun(q: Player, dur: number) { q.stunT = Math.max(q.stunT, dur); if (q.dash > 0) q.dash = 0; q.useT = 0; }
  knock(q: Player, dx: number, dz: number, f: number, up = 3) {
    if (q.brace > 0) return; if (q.hop > 0) q.hop = 0;
    const l = hypot(dx, dz) || 1, w = ANIMALS[q.animal].r > 0.7 ? 0.6 : 1;
    q.vx = (dx / l) * f * w; q.vz = (dz / l) * f * w; q.vy = Math.max(q.vy, up * w); q.ground = false; q.climb = false; if (q.dash > 0) q.dash = 0;
  }
  /** Lengvas pastūmimas žeme: apie 10–25 cm, neatplėšia nuo žemės. */
  shove(q: Player, dx: number, dz: number, f: number) { if (q.brace > 0) return; const l = hypot(dx, dz) || 1, w = ANIMALS[q.animal].r > 0.7 ? 0.6 : 1; q.vx += (dx / l) * f * w; q.vz += (dz / l) * f * w; }
  poison(q: Player, total: number, by: Player) {
    const dps = total / 2.5;
    q.poisonDps = Math.min(20, (q.poisonT > 0 ? q.poisonDps * (q.poisonT / 2.5) : 0) + dps); q.poisonT = 2.5; q.poisonBy = by.id;
  }
  uncoil(c: Player) {
    const v = this.get(c.coilTo); c.coilTo = -1; c.coilT = 0; c.rootT = 0;
    if (v) { v.coilBy = -1; v.rootT = Math.min(v.rootT, 0.1); }
  }
  centre(p: Player): V3 { return { x: p.x, y: p.y + ANIMALS[p.animal].h * 0.6, z: p.z }; }

  /** Priešai kūgyje su tiesioginiu matomumu. */
  private inCone(p: Player, range: number, arc: number, rewind = false) {
    const out: { q: Player; d: number }[] = [], o = aimOrigin(p, this.space), dir = dirOf(p.yaw, p.pitch), me = this.centre(p);
    for (const q of this.players) {
      if (!q.alive || q.team === p.team || q.burrow > 0) continue;
      const s = rewind ? this.spheresAt(q, p.rt) : q.sph;
      let best = 1e9;
      for (let i = 0; i < s.length; i += 5) {
        const dx = s[i] - me.x, dy = s[i + 1] - me.y, dz = s[i + 2] - me.z, D = hypot(dx, dy, dz), dd = D - s[i + 3];
        if (dd > range || dd >= best) continue;
        const ax = s[i] - o.x, ay = s[i + 1] - o.y, az = s[i + 2] - o.z, A = hypot(ax, ay, az) || 1;
        const ang = Math.acos(clamp((ax * dir.x + ay * dir.y + az * dir.z) / A, -1, 1)) - Math.asin(Math.min(1, s[i + 3] / Math.max(A, s[i + 3])));
        if (ang > arc && !(dd < 0.5 && dx * dir.x + dz * dir.z > 0)) continue;
        if (!this.space.clear(me, { x: s[i], y: s[i + 1], z: s[i + 2] })) continue;
        best = dd;
      }
      if (best < 1e8) out.push({ q, d: best });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  private hitSolid(p: Player, s: Solid | null, dmg: number) {
    if (!s || s.dead || (s.kind !== 'break' && s.kind !== 'ice')) return;
    if (s.kind === 'break') { const k = ANIMALS[p.animal].breaker ?? (p.it[1] === 2 ? 3 : 0); if (!k) { this.ev.push({ k: 'thud', id: s.id, x: p.x, y: p.y + 1, z: p.z }); return; } dmg *= k; } // laužia tik stiprieji arba su Lūžio nagais
    s.hp = (s.hp ?? 100) - dmg;
    this.ev.push({ k: 'crack', id: s.id, f: Math.max(0, s.hp / (s.maxHp ?? 200)) });
    if (s.hp <= 0) this.breakSolid(s);
  }
  breakSolid(s: Solid) {
    if (s.kind === 'break') { if (s.dead) return; s.dead = true; this.broken |= 1 << (this.breakIdx.get(s.id) ?? 0); this.ev.push({ k: 'break', id: s.id, x: (s.x0 + s.x1) / 2, y: 1.5, z: (s.z0 + s.z1) / 2 }); }
    else { const z = this.zones.find((q) => q.solid === s); if (z) z.t = z.dur; }
  }

  // ------------------------------------------------------------ pagrindinė ataka
  private attack(p: Player) {
    const an = ANIMALS[p.animal], a = an.atk;
    p.shotT = 1; if (p.invisT > 0) p.invisT = 0; p.useT = 0;
    const o = aimOrigin(p, this.space), d = dirOf(p.yaw, p.pitch);
    if (a.kind === 'melee') {
      const hits = this.inCone(p, a.range - 0.3, a.arc!, true);
      hits.forEach((h, i) => { if (i < 3) this.damage(h.q, a.dmg * (i ? 0.6 : 1), a.type, p, { melee: true, atk: true }); if (i < 3 && a.push && h.q.alive && h.q.rootT <= 0) this.shove(h.q, h.q.x - p.x, h.q.z - p.z, a.push); });
      const t = this.space.ray(o, d, a.range + 1); if (t < a.range + 1) this.hitSolid(p, this.space.rayHit, a.dmg);
      this.hitDecoys(p, o, d, a.range + 0.5, a.dmg, 0.6);
      this.ev.push({ k: 'atk', id: p.id, n: hits.length });
    } else if (a.kind === 'ray') {
      const ends: number[] = [];
      const sum = new Map<Player, number>();
      for (let i = 0; i < a.pellets!; i++) {
        const sx = (this.rnd() + this.rnd() - 1) * a.spread! * 1.4, sy = (this.rnd() + this.rnd() - 1) * a.spread! * 1.4;
        const e = dirOf(p.yaw + sx, p.pitch + sy);
        const L = this.space.ray(o, e, a.range), s = this.space.rayHit;
        const h = this.rayHitPlayers(p, o, e, L);
        const t = h ? h.t : L;
        ends.push(+(o.x + e.x * t).toFixed(2), +(o.y + e.y * t).toFixed(2), +(o.z + e.z * t).toFixed(2));
        if (h) {
          const fo = falloff(a, t);
          sum.set(h.p, (sum.get(h.p) ?? 0) + a.dmg * fo);
        } else if (L < a.range) this.hitSolid(p, s, a.dmg * 0.7);
        this.hitDecoys(p, o, e, t, a.dmg, 0);
        if (p.animal === 'eagle' && p.ultT > 0) this.blast(p, { x: o.x + e.x * t, y: o.y + e.y * t, z: o.z + e.z * t }, an.ab[3].v.r, an.ab[3].v.dmg, 'quill');
      }
      for (const [q, n] of sum) this.damage(q, n, a.type, p, { atk: true });
      this.ev.push({ k: 'atk', id: p.id, e: ends, n: sum.size });
    } else {
      this.shoot(p, 'atk:' + p.animal, a.speed!, a.grav!, a.radius!, a.dmg, a.range / a.speed!);
      this.ev.push({ k: 'atk', id: p.id });
    }
  }
  private hitDecoys(p: Player, o: V3, d: V3, L: number, dmg: number, rad: number) {
    for (const z of this.zones) if (z.kind === 'decoy' && z.team !== p.team && raySphere(o, d, L, z.x, z.y + 0.4, z.z, 0.55 + rad) >= 0) { z.hp -= dmg; if (z.hp <= 0) z.t = z.dur; }
  }
  private blast(p: Player, c: V3, r: number, dmg: number, type: DmgType) {
    for (const q of this.players) if (q.alive && q.team !== p.team && d3(this.centre(q), c) < r + 0.3) this.damage(q, dmg, type, p, {});
    this.ev.push({ k: 'boom', x: c.x, y: c.y, z: c.z, r });
  }
  shoot(p: Player, kind: string, speed: number, grav: number, r: number, dmg: number, life: number, pitchUp = 0) {
    const o = aimOrigin(p, this.space), d = dirOf(p.yaw, p.pitch + pitchUp);
    const q: Proj = { id: this.nextId++, kind, by: p.id, team: p.team, x: o.x, y: o.y, z: o.z, vx: d.x * speed, vy: d.y * speed, vz: d.z * speed, grav, r, life, dmg };
    this.proj.push(q);
    // delsos kompensacija: sviedinys pasivejamas per praeitį
    const lag = this.tick - p.rt;
    if (lag > 0.5) for (let t = p.rt; t < this.tick - 0.01 && q.life > 0; t++) this.stepProj(q, t);
  }

  // ------------------------------------------------------------ gebėjimai
  private zone(p: Player, kind: string, x: number, y: number, z: number, r: number, dur: number, extra: Partial<Zone> = {}) {
    const q: Zone = { id: this.nextId++, kind, by: p.id, team: p.team, x, y, z, r, t: 0, dur, yaw: p.yaw, hp: 0, ...extra };
    this.zones.push(q); return q;
  }
  /** Taškas ant žemės, į kurį žiūrima. */
  private ground(p: Player, range: number): V3 {
    const o = aimOrigin(p, this.space), d = dirOf(p.yaw, p.pitch), t = this.space.ray(o, d, range) - 0.4;
    const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    return { x, y: this.space.floor(x, z, 0.2, y + 0.3), z };
  }
  private cast(p: Player, slot: number) {
    if (slot === 4) { // išnirimas
      const v = ANIMALS.mole.ab[1].v;
      for (const q of this.players) if (q.alive && q.team !== p.team && dist2(p.x, p.z, q.x, q.z) < v.r + ANIMALS[q.animal].r * 0.5 && Math.abs(q.y - p.y) < 2) { this.damage(q, v.dmg, 'claw', p, { how: 'burrow' }); this.knock(q, q.x - p.x, q.z - p.z, 3, 5); }
      this.ev.push({ k: 'fx', s: 'emerge', id: p.id, x: p.x, y: p.y, z: p.z }); return;
    }
    const an = ANIMALS[p.animal], ab = an.ab[slot], v = ab.v;
    p.shotT = 1; p.useT = 0; p.dashHit = [];
    if (p.invisT > 0 && ab.id !== 'veil') p.invisT = 0;
    this.ev.push({ k: 'cast', id: p.id, s: slot, ab: ab.id, x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch });
    const c = this.centre(p);
    switch (ab.id) {
      case 'roar':
        for (const { q } of this.inCone(p, v.range, v.arc)) { this.slow(q, v.slow, v.dur); q.weakT = v.dur; q.weakA = v.weak; q.revealT = Math.max(q.revealT, v.dur); this.sonic(q, p, 5); }
        break;
      case 'mane': p.redT = v.dur; p.redA = v.red; p.hasteT = v.dur; p.hasteA = v.haste; break;
      case 'hunt': p.hasteT = v.dur; p.hasteA = v.haste; break;
      case 'pool': this.shoot(p, 'pool', v.speed, 16, 0.2, 0, 4, 0.12); break;
      case 'hood': {
        for (const q of this.enemies(p.team)) {
          if (dist2(p.x, p.z, q.x, q.z) > v.range || !this.space.clear({ x: c.x, y: p.y + 1.1, z: c.z }, { x: q.x, y: q.y + ANIMALS[q.animal].h, z: q.z })) continue;
          const f = Math.abs(wrap(Math.atan2(q.z - p.z, q.x - p.x) - p.yaw)), l = Math.abs(wrap(Math.atan2(p.z - q.z, p.x - q.x) - q.yaw));
          if (f < 1.3 && l < 1.15) this.blind(q, v.dur, p);
        } break;
      }
      case 'rain': { const g = this.ground(p, v.range); this.zone(p, 'rain', g.x, g.y, g.z, v.r, v.dur, { arm: 0.7 }); break; }
      case 'sweep':
        for (const q of this.enemies(p.team)) if (d3(c, this.centre(q)) < v.r + ANIMALS[q.animal].r && this.space.clear(c, this.centre(q))) { this.damage(q, v.dmg, 'blunt', p, { how: 'sweep' }); this.knock(q, q.x - p.x, q.z - p.z, v.push); }
        break;
      case 'shed':
        this.zone(p, 'decoy', p.x, p.y, p.z, 0.6, v.dur, { hp: v.hp }); this.heal(p, v.heal);
        p.slowT = p.poisonT = p.blindT = p.weakT = p.revealT = 0; p.hasteT = v.hdur; p.hasteA = v.haste; break;
      case 'knot':
        for (const q of this.enemies(p.team)) if (d3(c, this.centre(q)) < v.r && this.space.clear(c, this.centre(q))) {
          this.damage(q, v.dmg, 'blunt', p, { how: 'knot' }); const D = dist2(p.x, p.z, q.x, q.z);
          if (D > 1.6) this.knock(q, p.x - q.x, p.z - q.z, Math.min(16, D * 2.2), 3); q.rootT = Math.max(q.rootT, v.root);
        } break;
      case 'icewall': {
        const d = dirOf(p.yaw, 0), t = Math.min(v.range, Math.max(2.2, this.space.ray(c, d, v.range) - 0.6), 5);
        const x = p.x + d.x * t, z = p.z + d.z * t, y = this.space.floor(x, z, 0.3, p.y + 0.6);
        const ax = Math.abs(d.x) > Math.abs(d.z); // siena lygiuojama pagal ašis
        const L = this.space.ray({ x, y: y + 1, z }, ax ? { x: 0, y: 0, z: -1 } : { x: -1, y: 0, z: 0 }, v.w / 2 + 0.5), R = this.space.ray({ x, y: y + 1, z }, ax ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 }, v.w / 2 + 0.5);
        const s: Solid = { id: 100000 + this.nextId, y0: y, y1: y + v.h, kind: 'ice', hp: v.hp, maxHp: v.hp, temp: true, ...(ax ? { x0: x - 0.35, x1: x + 0.35, z0: z - L, z1: z + R } : { x0: x - L, x1: x + R, z0: z - 0.35, z1: z + 0.35 }) };
        this.space.dyn.push(s); this.zone(p, 'ice', x, y, z, v.w / 2, v.dur, { solid: s });
        this.ev.push({ k: 'ice', s: { ...s } }); break;
      }
      case 'breath': for (const { q } of this.inCone(p, v.range, v.arc)) { this.damage(q, v.dmg, 'cold', p, { how: 'breath' }); this.slow(q, v.slow, v.dur); } break;
      case 'blizzard': this.zone(p, 'blizzard', p.x, p.y, p.z, v.r, v.dur); break;
      case 'gust': {
        for (const { q } of this.inCone(p, v.range, v.arc)) { this.damage(q, v.dmg, 'blunt', p, { how: 'gust' }); this.knock(q, q.x - p.x, q.z - p.z, v.push, 4); }
        for (const b of this.proj) if (b.team !== p.team && hypot(b.x - p.x, b.y - p.y, b.z - p.z) < v.range && Math.abs(wrap(Math.atan2(b.z - p.z, b.x - p.x) - p.yaw)) < 1.2) b.life = 0;
        for (const z of this.zones) if (z.kind === 'fog' && dist2(z.x, z.z, p.x, p.z) < v.range) z.t = z.dur;
        break;
      }
      case 'keen': for (const q of this.enemies(p.team)) if (dist2(p.x, p.z, q.x, q.z) < v.r) q.revealT = Math.max(q.revealT, v.dur); break;
      case 'storm': break;
      case 'trap': case 'mound': { const g = this.space.floor(p.x, p.z, 0.3, p.y + 0.2); for (const z of this.zones.filter((z) => z.by === p.id && z.kind === ab.id).slice(0, -1)) z.t = z.dur; this.zone(p, ab.id, p.x, g, p.z, v.r, v.life, { arm: 0.9 }); break; } // daugiausia du vienu metu
      case 'snipe': {
        const o = aimOrigin(p, this.space), d = dirOf(p.yaw, p.pitch), L = this.space.ray(o, d, v.range), s = this.space.rayHit, h = this.rayHitPlayers(p, o, d, L, 0.05), t = h ? h.t : L;
        if (h) this.damage(h.p, v.dmg, 'quill', p, { how: 'snipe' }); else this.hitSolid(p, s, v.dmg);
        this.ev.push({ k: 'ray', s: 'snipe', id: p.id, e: [o.x + d.x * t, o.y + d.y * t, o.z + d.z * t] }); break;
      }
      case 'needles': this.zone(p, 'needles', p.x, p.y, p.z, v.r, v.dur); break;
      case 'stomp': for (const q of this.enemies(p.team)) if (dist2(p.x, p.z, q.x, q.z) < v.r && Math.abs(q.y - p.y) < 1.6 && q.ground) { this.damage(q, v.dmg, 'sonic', p, { how: 'stomp' }); this.slow(q, v.slow, v.dur); this.knock(q, q.x - p.x, q.z - p.z, 1, 4); } break;
      case 'hide': for (const q of this.players) if (q.alive && q.team === p.team && dist2(p.x, p.z, q.x, q.z) < v.r) { q.tmpArmor = Math.max(q.tmpArmor, v.amt); q.tmpT = v.dur; } break;
      case 'stampede': { const d = dirOf(p.yaw, 0); this.proj.push({ id: this.nextId++, kind: 'stampede', by: p.id, team: p.team, x: p.x, y: p.y + 1, z: p.z, vx: d.x * v.speed, vy: 0, vz: d.z * v.speed, grav: 0, r: v.r, life: v.range / v.speed, dmg: v.dmg, hit: [] }); break; }
      case 'burst': this.shoot(p, 'burst', v.speed, 14, 0.22, 0, 1.1, 0.1); break;
      case 'hook': {
        const o = aimOrigin(p, this.space), d = dirOf(p.yaw, p.pitch), L = this.space.ray(o, d, v.range), h = this.rayHitPlayers(p, o, d, L, 0.25), t = h ? h.t : L;
        if (h) { this.damage(h.p, v.dmg, 'blunt', p, { how: 'hook' }); const q = h.p, D = Math.max(1, dist2(p.x, p.z, q.x, q.z)); if (q.alive) { this.down(q); this.knock(q, p.x - q.x, p.z - q.z, Math.min(v.pull, D * 1.9), 4); this.stun(q, 0.35); } }
        this.ev.push({ k: 'ray', s: 'hook', id: p.id, e: [o.x + d.x * t, o.y + d.y * t, o.z + d.z * t] }); break;
      }
      case 'veil': p.invisT = v.dur; p.hasteT = v.dur; p.hasteA = v.haste; p.shotT = 0; break;
      case 'rainbow':
        for (const q of this.players) if (q.alive && dist2(p.x, p.z, q.x, q.z) < v.r) { if (q.team === p.team) { q.invisT = v.dur; q.shotT = 0; } else if (this.space.clear(c, this.centre(q))) this.blind(q, v.blind, p); }
        break;
      case 'fog': case 'mud': this.shoot(p, ab.id, v.speed, 15, 0.2, 0, 3, 0.12); break;
      case 'pond': this.zone(p, 'pond', p.x, p.y, p.z, v.r, v.dur); break;
      case 'chorus': for (const q of this.players) if (q.alive && q.team === p.team) { const g = this.heal(q, v.heal); if (g) this.ev.push({ k: 'heal', to: q.id, by: p.id, n: Math.round(g) }); q.hasteT = v.dur; q.hasteA = v.haste; } break;
      case 'sense': this.zone(p, 'sense', p.x, p.y, p.z, v.r, v.dur); break;
      case 'quake': {
        const d = dirOf(p.yaw, 0);
        for (const q of this.enemies(p.team)) { const rx = q.x - p.x, rz = q.z - p.z, al = rx * d.x + rz * d.z, sd = Math.abs(rx * d.z - rz * d.x); if (al > -1 && al < v.range && sd < v.w / 2 + ANIMALS[q.animal].r * 0.7 && q.y < 2.6 && (q.ground || q.y < 0.8)) { this.damage(q, v.dmg, 'sonic', p, { how: 'quake' }); if (q.alive) { this.knock(q, d.x, d.z, 1, 6); this.stun(q, v.stun); } } }
        for (const s of this.map.solids) if (s.kind === 'break' && !s.dead) { const x = (s.x0 + s.x1) / 2 - p.x, z = (s.z0 + s.z1) / 2 - p.z, al = x * d.x + z * d.z; if (al > 0 && al < v.range && Math.abs(x * d.z - z * d.x) < 3) this.breakSolid(s); }
        break;
      }
    }
  }
  private sonic(q: Player, by: Player, dmg: number) { q.still = 0; q.invisT = 0; this.damage(q, dmg, 'sonic', by, { how: 'roar' }); }
  blind(q: Player, dur: number, by: Player) { dur = Math.min(dur, 1.2); q.blindT = Math.max(q.blindT, dur); this.ev.push({ k: 'blind', id: q.id, by: by.id, t: dur }); }

  private dashTouch(p: Player) {
    const a = ANIMALS[p.animal], ab = a.ab[1], v = ab.v;
    if (a.breaker && p.dash > 0) for (const s of this.space.query(p.x - a.r - 0.5, p.z - a.r - 0.5, p.x + a.r + 0.5, p.z + a.r + 0.5).slice()) if (s.kind === 'break' || (s.kind === 'ice' && this.zones.find((z) => z.solid === s)?.team !== p.team)) this.breakSolid(s);
    for (const q of this.players) {
      if (!q.alive || q.team === p.team || q.burrow > 0 || p.dashHit.includes(q.id)) continue;
      const rr = a.r + ANIMALS[q.animal].r + 0.45;
      if (dist2(p.x, p.z, q.x, q.z) > rr || p.y > q.y + bodyHeight(q) + 0.5 || q.y > p.y + a.h + 0.5) continue;
      p.dashHit.push(q.id);
      const type: DmgType = ab.id === 'roll' ? 'quill' : ab.id === 'smash' || ab.id === 'charge' || ab.id === 'coil' ? 'blunt' : 'claw';
      if (v.dmg) this.damage(q, v.dmg, type, p, { how: ab.id });
      this.ev.push({ k: 'fx', s: 'impact', id: p.id, x: (p.x + q.x) / 2, y: p.y + 0.8, z: (p.z + q.z) / 2 });
      if (!q.alive) { if (ab.id !== 'charge') continue; }
      if (v.poison) this.poison(q, v.poison, p);
      if (v.stun) this.stun(q, v.stun);
      if (v.slow) this.slow(q, v.slow, 1.5);
      if (v.push) this.knock(q, p.dvx || q.x - p.x, p.dvz || q.z - p.z, v.push, 3.5);
      if (ab.id === 'coil' && q.alive && q.coilBy === -1) {
        p.coilTo = q.id; q.coilBy = p.id; p.coilT = v.dur; p.coilDmg = 0; p.rootT = v.dur; q.rootT = v.dur; q.useT = 0; if (q.dash > 0) q.dash = 0;
        p.dash = 0; p.vx = p.vz = q.vx = q.vz = 0; break;
      }
      if (ab.id !== 'charge' && ab.id !== 'roll') { p.dash = 0; p.vx *= 0.25; p.vz *= 0.25; if (a.id === 'eagle') p.vy = 3; break; }
    }
  }

  // ------------------------------------------------------------ kiaušinis
  siteAt(x: number, z: number): Site | null { for (const s of this.map.sites) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) return s; return null; }
  /** Kiaušinio darbai: pakelti (1 s), padėti į Lizdą (2 s), išplėšti iš priešų Lizdo (3 s). */
  private use(p: Player, i: Input) {
    if (this.mode !== 'classic' || this.phase !== 'live') return;
    const e = this.egg, hold = !!(i.b & 64) && p.stunT <= 0 && p.coilBy === -1 && p.burrow <= 0;
    const calm = hypot(p.vx, p.vz) < 0.8 && p.ground, near = (r: number) => dist2(p.x, p.z, e.x, e.z) < r && Math.abs(p.y - e.y) < 1.8;
    let need = 0, what = '';
    if (hold && !this.over) {
      if (e.st === 'ground' && near(1.8)) { need = RULES.pick; what = 'picking'; }
      else if (e.st === 'carried' && e.by === p.id && calm && this.siteAt(p.x, p.z)) { need = RULES.place; what = 'placing'; }
      else if (e.st === 'placed' && e.team !== p.team && near(2.1) && calm) { need = RULES.loot; what = 'looting'; }
    }
    if (!need) { p.useT = 0; return; }
    if (p.useT === 0) this.ev.push({ k: 'egg', s: what, id: p.id, x: p.x, y: p.y, z: p.z });
    p.useT += DT; if (what !== 'picking') p.rootT = Math.max(p.rootT, 0.06);
    if (p.useT < need) return;
    p.useT = 0; this.gain(p, ENERGY.egg);
    if (what === 'placing') {
      const s = this.siteAt(p.x, p.z)!;
      this.egg = { ...e, st: 'placed', by: -1, team: p.team, x: p.x + Math.cos(p.yaw) * 0.6, y: p.y, z: p.z + Math.sin(p.yaw) * 0.6, site: s.id };
      p.plants++; p.carry = false; this.ev.push({ k: 'egg', s: 'placed', id: p.id, team: p.team, site: s.id });
    } else {
      if (what === 'looting') p.steals++;
      this.egg = { ...e, st: 'carried', by: p.id, team: p.team, site: '' }; this.ev.push({ k: 'egg', s: what === 'looting' ? 'loot' : 'pick', id: p.id, team: p.team });
    }
  }

  // ------------------------------------------------------------ pasaulio žingsnis
  /** Pėdsakai uoslei: kas 0,5 s kiekvieno gyvūno vieta, galioja 6 s. */
  scent: { x: number; z: number; team: number; t: number }[] = [];
  step() {
    this.tick++;
    if (this.tick % ticks(0.5) === 0 && this.players.some((p) => p.it[2] === 2)) { const old = this.tick - ticks(6); this.scent = this.scent.filter((s) => s.t > old); for (const p of this.players) if (p.alive && p.ground && p.burrow <= 0) this.scent.push({ x: p.x, z: p.z, team: p.team, t: this.tick }); }
    for (const p of this.players) {
      if (p.alive) this.status(p);
      else if (this.mode !== 'classic' && this.phase === 'live') { p.respawn -= DT; if (p.respawn <= 0) this.spawn(p); }
    }
    for (const b of this.proj) this.stepProj(b);
    if (this.proj.length) this.proj = this.proj.filter((b) => b.life > 0);
    for (const z of this.zones) this.stepZone(z);
    if (this.zones.some((z) => z.t >= z.dur)) { for (const z of this.zones) if (z.t >= z.dur) this.endZone(z); this.zones = this.zones.filter((z) => z.t < z.dur); }
    if (this.history) for (const p of this.players) if (p.alive) this.record(p, this.tick);
    if (this.tick % ticks(0.1) === 0) this.vision();
    this.rounds();
  }
  private status(p: Player) {
    const dec = (v: number) => (v > DT ? v - DT : 0);
    p.blindT = dec(p.blindT); p.revealT = dec(p.revealT); p.invisT = dec(p.invisT); p.redT = dec(p.redT); p.weakT = dec(p.weakT); p.shotT = dec(p.shotT);
    if (p.tmpT > 0) { p.tmpT = dec(p.tmpT); if (p.tmpT === 0) p.tmpArmor = 0; }
    if (p.y < -9) { let by: Player | null = null, bt = this.tick - ticks(3); for (const [id, t] of p.hurt) if (t > bt) { bt = t; by = this.get(id) ?? null; } this.kill(p, by, 'pit', false); return; } // įkrito į bedugnę – nukovimas tam, kas pastūmė
    p.hurtT += DT; if (p.it[0] === 2 && p.hurtT > 8 && p.armor < 25) p.armor = 25;
    if (this.over && this.phase === 'live') { p.hp -= p.maxHp * RULES.drain * DT; if (p.hp <= 0.01) { this.kill(p, null, 'over', false); return; } }
    if (this.mode !== 'classic') this.gain(p, DT);
    if (p.poisonT > 0) {
      p.poisonT = dec(p.poisonT);
      if (this.tick % ticks(1 / 3) === 0) this.damage(p, p.poisonDps / 3, 'venom', this.get(p.poisonBy) ?? null, { quiet: true, how: 'poison' });
    }
    if (p.coilTo !== -1) {
      const q = this.get(p.coilTo), v = ANIMALS.anaconda.ab[1].v; p.coilT = dec(p.coilT);
      if (!q || !q.alive || p.coilT === 0 || p.stunT > 0 || dist2(p.x, p.z, q.x, q.z) > 3.5) this.uncoil(p);
      else if (this.tick % ticks(0.2) === 0) this.damage(q, v.dps / 5, 'blunt', p, { how: 'coil', quiet: true });
    }
    if (p.animal === 'lion' && p.ultT > 0) for (const q of this.players) if (q.team !== p.team && q.alive && dist2(p.x, p.z, q.x, q.z) < ANIMALS.lion.ab[3].v.range) q.revealT = Math.max(q.revealT, 0.3);
  }
  private stepProj(b: Proj, rewindTo = -1) {
    const by = this.get(b.by); b.life -= DT;
    if (!by) { b.life = 0; return; }
    if (b.kind === 'stampede') {
      const v = ANIMALS.rhino.ab[3].v, L = hypot(b.vx, b.vz) * DT;
      for (const q of this.enemies(b.team)) if (!b.hit!.includes(q.id) && q.burrow <= 0 && dist2(b.x, b.z, q.x, q.z) < b.r + ANIMALS[q.animal].r * 0.5 && Math.abs(q.y - b.y + 1) < 2.2) { b.hit!.push(q.id); this.damage(q, b.dmg, 'blunt', by, { how: 'stampede' }); this.knock(q, b.vx, b.vz, v.push, 5); this.stun(q, v.stun); }
      const t = this.space.ray({ x: b.x, y: b.y, z: b.z }, { x: b.vx * DT / L, y: 0, z: b.vz * DT / L }, L + 0.6), s = this.space.rayHit;
      if (t < L + 0.6) { if (s?.kind === 'break') this.breakSolid(s); else if (s && s.y1 > 2) b.life = 0; }
      b.x += b.vx * DT; b.z += b.vz * DT; return;
    }
    b.vy -= b.grav * DT;
    const L = hypot(b.vx, b.vy, b.vz) * DT, d = { x: b.vx * DT / L, y: b.vy * DT / L, z: b.vz * DT / L }, o = { x: b.x, y: b.y, z: b.z };
    const t = this.space.ray(o, d, L), s = this.space.rayHit, wallHit = t < L - 1e-6;
    const atk = b.kind.startsWith('atk:');
    let end = wallHit ? t : L, hitP: Player | null = null;
    for (const q of this.players) {
      if (!q.alive || q.team === b.team || Math.abs(q.x - b.x) > 9 || Math.abs(q.z - b.z) > 9) continue;
      const sph = rewindTo >= 0 ? this.spheresAt(q, rewindTo) : q.sph;
      for (let i = 0; i < sph.length; i += 5) { const u = raySphere(o, d, end, sph[i], sph[i + 1], sph[i + 2], sph[i + 3] + b.r); if (u >= 0 && (u < end || !hitP)) { end = u; hitP = q; } }
    }
    b.x += d.x * end; b.y += d.y * end; b.z += d.z * end;
    if (hitP || wallHit || (b.kind === 'burst' && b.life <= 0)) {
      const left = b.life; b.life = 0;
      if (atk) {
        const a = ANIMALS[by.animal].atk, far = falloff(a, a.range - left * a.speed!);
        if (hitP) {
          this.damage(hitP, b.dmg * far, a.type, by, { atk: true });
          if (hitP.alive) { if (a.poison) this.poison(hitP, a.poison, by); if (a.slow) this.slow(hitP, a.slow, 1); if (a.down) this.down(hitP); }
        } else { this.hitSolid(by, s, b.dmg * 0.7); this.hitDecoys(by, o, d, end + 0.1, b.dmg, 0.1); }
        this.ev.push({ k: 'pop', s: by.animal, x: b.x, y: b.y, z: b.z });
      } else this.burst(b, by);
    } else if (atk) for (const z of this.zones) if (z.kind === 'decoy' && z.team !== b.team && hypot(z.x - b.x, z.y + 0.4 - b.y, z.z - b.z) < 0.9) { z.hp -= b.dmg; b.life = 0; if (z.hp <= 0) z.t = z.dur; }
  }
  private burst(b: Proj, by: Player) {
    const v = ANIMALS[by.animal].ab[b.kind === 'mud' ? 2 : 0].v;
    const y = this.space.floor(b.x, b.z, 0.2, b.y + 0.2);
    if (b.kind === 'pool') this.zone(by, 'pool', b.x, y, b.z, v.r, v.dur);
    else if (b.kind === 'mud') this.zone(by, 'mud', b.x, y, b.z, v.r, v.dur);
    else if (b.kind === 'fog') this.zone(by, 'fog', b.x, y, b.z, v.r, v.dur);
    else if (b.kind === 'burst') {
      const c = { x: b.x, y: b.y + 0.2, z: b.z };
      for (const q of this.players) if (q.alive && q.team !== by.team && q.burrow <= 0) {
        const D = d3(c, this.centre(q)); if (D > v.r * 2.2 || !this.space.clear(c, this.centre(q))) continue;
        const l = Math.abs(wrap(Math.atan2(b.z - q.z, b.x - q.x) - q.yaw));
        if (D < v.r * 0.6 || l < 1.2) this.blind(q, D < v.r ? v.dur : v.dur * 0.6, by);
      }
      this.ev.push({ k: 'fx', s: 'paint', id: by.id, x: b.x, y: b.y, z: b.z });
    }
  }
  private endZone(z: Zone) { if (z.solid) { this.space.dyn = this.space.dyn.filter((s) => s !== z.solid); this.ev.push({ k: 'iceEnd', id: z.solid.id, x: z.x, y: z.y, z: z.z }); } }
  private stepZone(z: Zone) {
    z.t += DT; if (z.arm) z.arm = Math.max(0, z.arm - DT);
    const by = this.get(z.by); if (!by) { z.t = z.dur; return; }
    const v = (i: number) => ANIMALS[by.animal].ab[i].v;
    const every = this.tick % ticks(0.2) === 0;
    const near = (q: Player, dy = 1.8) => q.alive && q.burrow <= 0 && dist2(z.x, z.z, q.x, q.z) < z.r + ANIMALS[q.animal].r * 0.4 && Math.abs(q.y - z.y) < dy;
    switch (z.kind) {
      case 'pool': if (every) for (const q of this.players) if (q.team !== z.team && near(q)) { this.damage(q, v(0).dps / 5, 'venom', by, { quiet: true, how: 'pool' }); this.slow(q, v(0).slow, 0.5); } break;
      case 'rain': if (every && !z.arm) for (const q of this.players) if (q.team !== z.team && near(q, 6)) { this.damage(q, v(3).dps / 5, 'venom', by, { quiet: true, how: 'rain' }); this.slow(q, v(3).slow, 0.4); } break;
      case 'mud': if (every) for (const q of this.players) if (q.team !== z.team && near(q, 1)) this.slow(q, v(2).slow, 0.5); break;
      case 'pond': if (every) for (const q of this.players) if (q.team === z.team && near(q)) { const g = this.heal(q, v(1).hps / 5); if (g > 0) this.ev.push({ k: 'heal', to: q.id, by: by.id, n: +g.toFixed(1) }); } break;
      case 'blizzard':
        if (!by.alive) { z.t = z.dur; break; } z.x = by.x; z.y = by.y; z.z = by.z;
        if (every) for (const q of this.players) if (q.team !== z.team && near(q, 3)) { this.damage(q, v(3).dps / 5, 'cold', by, { quiet: true, how: 'blizzard' }); this.slow(q, v(3).slow, 0.5); } break;
      case 'needles':
        if (!by.alive) { z.t = z.dur; break; } z.x = by.x; z.y = by.y; z.z = by.z;
        if (every) { const c = this.centre(by); for (const q of this.players) if (q.team !== z.team && near(q, 3) && this.space.clear(c, this.centre(q))) this.damage(q, v(3).dps / 5 * (dist2(z.x, z.z, q.x, q.z) < z.r * 0.55 ? 1 : 0.6), 'quill', by, { quiet: true, how: 'needles' }); } break;
      case 'sense': if (!by.alive) { z.t = z.dur; break; } z.x = by.x; z.z = by.z; for (const q of this.players) if (q.team !== z.team && q.alive && near(q, 9) && hypot(q.vx, q.vz) > 1.5 && q.ground) q.revealT = Math.max(q.revealT, 0.4); break;
      case 'trap': case 'mound':
        if (!z.arm) for (const q of this.players) if (q.team !== z.team && near(q, 1)) {
          if (z.kind === 'trap') { this.damage(q, v(0).dmg, 'quill', by, { how: 'trap' }); this.slow(q, v(0).slow, v(0).dur); q.revealT = Math.max(q.revealT, v(0).dur); }
          else { this.damage(q, v(0).dmg, 'blunt', by, { how: 'mound' }); this.knock(q, q.x - z.x, q.z - z.z, 2, v(0).up); q.revealT = Math.max(q.revealT, 1.5); }
          z.t = z.dur; this.ev.push({ k: 'fx', s: z.kind, id: by.id, x: z.x, y: z.y, z: z.z }); break;
        } break;
    }
  }

  // ------------------------------------------------------------ matomumas
  /** Ar rūkas užstoja atkarpą. */
  fogged(a: V3, b: V3) {
    for (const z of this.zones) {
      if (z.kind !== 'fog' && z.kind !== 'blizzard') continue;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L2 = dx * dx + dy * dy + dz * dz || 1;
      const t = clamp(((z.x - a.x) * dx + (z.y + 1 - a.y) * dy + (z.z - a.z) * dz) / L2, 0, 1);
      const D = hypot(a.x + dx * t - z.x, a.y + dy * t - z.y - 1, a.z + dz * t - z.z);
      if (D < z.r * 0.92 && (z.kind === 'fog' ? L2 > 6 : L2 > 100)) return true;
    }
    return false;
  }
  hidden(q: Player, d: number) {
    if (q.revealT > 0) return false;
    if (q.invisT > 0) return d > 2.5;
    if (q.animal === 'chameleon' && q.still > 1.2 && q.shotT <= 0) return d > 4.5;
    if (q.shotT <= 0 && q.ground && ANIMALS[q.animal].h < 1.2) for (const g of this.map.grass) if (q.x > g.x0 && q.x < g.x1 && q.z > g.z0 && q.z < g.z1) return d > 6;
    return false;
  }
  canSee(p: Player, q: Player) {
    if (p.blindT > 0.2 || q.burrow > 0) return false;
    const d = dist2(p.x, p.z, q.x, q.z);
    if (this.hidden(q, d)) return false;
    const a: V3 = { x: p.x, y: p.y + ANIMALS[p.animal].eye, z: p.z }, h = ANIMALS[q.animal].h;
    const c: V3 = { x: q.x, y: q.y + h * 0.9 + (this.up(q) ? 0.4 : 0), z: q.z };
    if (this.zones.length && this.fogged(a, c)) return false;
    return this.space.clear(a, c) || this.space.clear(a, { x: q.x, y: q.y + h * 0.35, z: q.z });
  }
  private vision() {
    this.teamSees[0].clear(); this.teamSees[1].clear();
    const n = this.players.length;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const p = this.players[i], q = this.players[j]; if (p.team === q.team) continue;
      const v = p.alive && q.alive && this.canSee(p, q) ? 1 : 0;
      this.seen[i * 64 + j] = v; if (v || (q.alive && q.revealT > 0)) this.teamSees[p.team].add(q.id);
    }
  }
  sees(p: Player, q: Player) { return this.seen[this.players.indexOf(p) * 64 + this.players.indexOf(q)] === 1; }

  // ------------------------------------------------------------ raundai
  endRound(w: 0 | 1, why: string) {
    if (this.phase !== 'live') return;
    this.phase = 'post'; this.timer = this.buyTime >= 0 && !this.history ? Math.min(this.buyTime, RULES.post) : RULES.post; this.score[w]++; const l = (1 - w) as 0 | 1;
    this.lossStreak[w] = 0; const n = Math.min(DROPS.loss.length - 1, this.lossStreak[l]++);
    this.roundLog.push({ win: w, why });
    for (const p of this.players) p.drops = Math.min(DROPS.cap, p.drops + (p.team === w ? DROPS.win + (why === 'hatched' ? DROPS.hatch : 0) : DROPS.loss[n]));
    this.ev.push({ k: 'roundEnd', w, why, score: [...this.score] });
  }
  private rounds() {
    if (this.phase === 'end') return;
    this.timer -= DT;
    if (this.mode === 'range') return;
    if (this.script && this.phase === 'live') { const e = this.egg; this.timer = RULES.live; if (e.st === 'carried') { const c = this.get(e.by); if (c) { e.x = c.x; e.y = c.y; e.z = c.z; } } if (e.st === 'placed') { e.warm[e.team] += DT; if (e.warm[e.team] >= RULES.warm) { e.st = 'done'; this.ev.push({ k: 'egg', s: 'hatched', x: e.x, y: e.y, z: e.z }); } } return; }
    if (this.mode === 'quick') {
      const c = this.map.centre; const n = [0, 0];
      for (const p of this.players) if (p.alive && dist2(p.x, p.z, c.x, c.z) < 6 && Math.abs(p.y - c.y) < 4) n[p.team]++;
      const k = this.cap;
      if (n[0] !== n[1] && (!n[0] || !n[1])) {
        const t = n[0] ? 0 : 1, s = DT * 0.22 * Math.min(3, n[t]);
        if (k.own !== t) { k.prog += s; if (k.prog >= 1) { k.own = t; k.prog = 0; this.ev.push({ k: 'cap', t }); } } else k.prog = Math.max(0, k.prog - s);
      } else if (!n[0] && !n[1]) k.prog = Math.max(0, k.prog - DT * 0.1);
      if (k.own >= 0) k.pts[k.own] += DT * 0.9;
      this.score = [Math.floor(k.pts[0]), Math.floor(k.pts[1])];
      if (k.pts[0] >= 100 || k.pts[1] >= 100 || this.timer <= 0) this.finish(k.pts[0] > k.pts[1] ? 0 : 1);
      return;
    }
    if (this.phase === 'buy' && this.timer <= 0) { this.phase = 'live'; this.timer = RULES.live; this.env.freeze = false; this.space.barriers = false; this.ev.push({ k: 'live' }); }
    else if (this.phase === 'live') {
      const e = this.egg;
      if (e.st === 'none') { e.t -= DT; if (e.t <= 0) { e.st = 'ground'; e.t = 0; this.ev.push({ k: 'egg', s: 'appear', x: e.x, y: e.y, z: e.z }); } }
      if (e.st === 'carried') { const c = this.get(e.by); if (c) { e.x = c.x; e.y = c.y; e.z = c.z; if (this.tick % ticks(1) === 0) this.sound(c, 'beat', 20); } }
      if (e.st === 'placed') {
        e.warm[e.team] += DT; for (const q of this.players) if (q.alive && q.team === e.team && dist2(q.x, q.z, e.x, e.z) < 7) this.heal(q, RULES.nest * DT); // šiltas Lizdas gydo sergėtojus
        if (e.warm[e.team] >= RULES.warm) { this.ev.push({ k: 'egg', s: 'hatched', x: e.x, y: e.y, z: e.z }); e.st = 'done'; return this.endRound(e.team as 0 | 1, 'hatched'); }
      }
      const al = [0, 0]; for (const p of this.players) if (p.alive) al[p.team]++;
      const [a, b] = e.warm;
      if (!al[0] && !al[1]) return this.endRound(a !== b ? (a > b ? 0 : 1) : this.rnd() < 0.5 ? 0 : 1, 'wipe');
      if (!al[1]) return this.endRound(0, 'wipe'); if (!al[0]) return this.endRound(1, 'wipe');
      if (this.timer <= 0) {
        if (this.over) { const h = [0, 0]; for (const p of this.players) if (p.alive) h[p.team] += p.hp / p.maxHp; return this.endRound(h[0] >= h[1] ? 0 : 1, 'time'); }
        if (Math.abs(a - b) > 0.05) return this.endRound(a > b ? 0 : 1, 'warmer');
        this.over = true; this.timer = RULES.over; if (e.st === 'carried') { const c = this.get(e.by); if (c) this.dropEgg(c); } this.ev.push({ k: 'over' });
      }
    } else if (this.phase === 'post' && this.timer <= 0) {
      if (Math.max(...this.score) >= this.win) return this.finish(this.score[0] > this.score[1] ? 0 : 1);
      this.newRound();
    }
  }
  private finish(w: number) { this.phase = 'end'; this.winner = w; this.env.freeze = true; this.ev.push({ k: 'end', w, score: [...this.score] }); }
}
