import type { Limit } from './filtras.ts';
import { ANIMAL_IDS, ANIMALS, ENERGY, type AnimalId } from './animals.ts';
import { Bots, SKILLS } from './bots.ts';
import { CAM } from './camera.ts';
import { MAP_IDS } from './maps/index.ts';
import { dirOf, dist2, DT, NET, rng, TICK, ticks, wrap, type Rng } from './math.ts';
import { noInput, type Input } from './movement.ts';
import { packPlayer, packSelf } from './protocol.ts';
import { Lesson } from './pamoka.ts';
import { World, type Mode, type Player } from './world.ts';

/** Ryšys su žaidėju: tikras WebSocket serveryje arba tiesioginis kvietimas naršyklėje. */
export interface Conn { up(): boolean; send(m: unknown): void; kill?(): void }
type Timer = ReturnType<typeof setTimeout>;
/** Vietinio ar bandomojo žaidimo parinktys. */
export interface RoomOpts { seed?: number; bots?: number; buyTime?: number; local?: boolean }

export interface Client {
  ws: Conn | null; id: number; token: string; name: string; room: Room | null; team: 0 | 1; animal: AnimalId | null; skin: number; ready: boolean; again?: boolean; ping?: number; limit?: Limit;
  queue: Input[]; ack: number; credit: number; lost: number; rate: number; alive: boolean; empty: number; spect: number;
}
export const send = (c: Client, m: unknown) => { if (c.ws?.up()) c.ws.send(m); };
const BOT_NAMES = ['Ąžuolas', 'Beržė', 'Kadagys', 'Smilga', 'Žiemys', 'Rūta', 'Gintė', 'Vėtra', 'Audra', 'Perlis', 'Uosis', 'Migla', 'Skroblas', 'Liepa', 'Viksva', 'Šermukšnis'];
const code = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPRSTUVZ'[Math.floor(Math.random() * 20)]).join('');

export class Room {
  code = code(); clients: Client[] = []; w: World | null = null; bots: Bots | null = null; timer: Timer | null = null;
  state: 'lobby' | 'play' = 'lobby'; startIn = -1; host = -1; private next = 0; private lastSeen = new Map<number, number>(); private overAt = 0; closed = false;
  private visCache = new Map<string, boolean>(); stepMs = 0; private cd: Timer; private evq: Record<string, unknown>[] = []; private rnd: Rng = rng(1); paused = false; stepLog: number[] = []; log: Record<string, unknown>[] = [];
  /** Kas ką nukovė – 3 s aukai rodoma, kur nukovėjas. */
  private slain = new Map<number, { by: number; t: number }>();
  constructor(public mode: Mode, public map: string, public diff: number, public open: boolean, private onEmpty: (r: Room) => void, public opts: RoomOpts = {}) {
    this.cd = setInterval(() => this.countdown(), 1000);
  }
  // ------------------------------------------------------------ laukiamasis
  join(c: Client, quiet = false) {
    if (this.clients.length >= 10) return false;
    c.room = this; c.ready = false; c.queue = []; c.ack = 0; c.credit = 0; c.lost = 0; c.spect = -1;
    const n = [0, 1].map((t) => this.clients.filter((q) => q.team === t).length); c.team = n[0] <= n[1] ? 0 : 1;
    if (this.host < 0) this.host = c.id;
    this.clients.push(c);
    if (c.animal && this.taken(c, c.animal)) c.animal = null;
    if (this.state === 'play') this.midJoin(c); else if (!quiet) this.lobby();
    return true;
  }
  private taken(c: Client, a: AnimalId) { return this.mode === 'classic' || this.mode === 'quick' ? this.clients.some((q) => q !== c && q.team === c.team && q.animal === a) : false; }
  leave(c: Client) {
    this.clients = this.clients.filter((q) => q !== c); c.room = null;
    if (this.w) { const p = this.w.get(c.id); if (p) { this.rename(p, Math.min(-100, ...this.w.players.map((q) => q.id)) - 1); p.on = true; p.bot = true; p.name = p.name + ' (botas)'; this.bots!.addBot(p, SKILLS[this.diff]); this.roster(); } }
    if (this.host === c.id) this.host = this.clients[0]?.id ?? -1;
    if (!this.clients.length) return this.close();
    if (this.state === 'lobby') this.lobby();
  }
  /** Kūnas keičia šeimininką: naujas numeris visur, kur jis minimas. */
  private rename(p: Player, id: number) {
    const w = this.w!, was = p.id; this.bots!.removeBot(was); w.byId.delete(was); if (w.egg.by === was) w.egg.by = id;
    for (const z of w.zones) if (z.by === was) z.by = id; for (const q of w.proj) if (q.by === was) q.by = id;
    for (const q of w.players) { if (q.coilBy === was) q.coilBy = id; if (q.coilTo === was) q.coilTo = id; for (const m of [q.hurt, q.hurtBy]) { const v = m.get(was); if (v !== undefined) { m.delete(was); m.set(id, v); } } }
    p.id = id; w.byId.set(id, p);
  }
  /** Ryšys nutrūko – kūną laikinai valdo botas. */
  drop(c: Client) { c.ws = null; c.lost = Date.now(); const p = this.w?.get(c.id); if (this.state === 'lobby') return this.leave(c); if (p) { p.on = false; this.bots!.addBot(p, SKILLS[this.diff]); } }
  back(c: Client) { const p = this.w?.get(c.id); c.lost = 0; c.ack = 0; c.queue = []; c.credit = 0; if (p) { p.on = true; this.bots!.removeBot(c.id); } this.sendStart(c); }
  pick(c: Client, a: AnimalId, skin: number) {
    if (typeof a !== 'string' || !Object.hasOwn(ANIMALS, a)) return;
    if (this.state === 'play') { // poligone galima keisti gyvūną bet kada; greitame režime – atgimstant
      const p = this.w!.get(c.id); if (!p || this.mode === 'classic' || (this.mode === 'quick' && this.w!.players.some((q) => q !== p && q.team === p.team && (q.next?.a ?? q.animal) === a))) return;
      c.animal = a; c.skin = skin; if (this.mode === 'quick') { p.next = { a, skin }; return; } p.skin = skin;
      if (p.animal !== a) { this.w!.clearOf(p); p.animal = a; p.ultMax = ENERGY.max; p.ult = 0; if (this.mode === 'range') p.ult = p.ultMax; this.w!.spawn(p); }
      this.roster(); return;
    }
    if (this.taken(c, a)) return send(c, { t: 'err', m: 'taken' });
    c.animal = a; c.skin = skin; this.lobby();
  }
  setTeam(c: Client, t: 0 | 1) { if (this.state !== 'lobby' || this.clients.filter((q) => q.team === t && q !== c).length >= 5) return; c.team = t; if (c.animal && this.taken(c, c.animal)) c.animal = null; c.ready = false; this.lobby(); }
  setReady(c: Client, v: boolean) { if (this.state !== 'lobby') return; c.ready = v && !!c.animal; this.lobby(); if (this.clients.every((q) => q.ready)) this.startIn = Math.min(this.startIn < 0 ? 99 : this.startIn, 3); else if (!this.open) this.startIn = -1; }
  config(c: Client, m: { map?: string; diff?: number; mode?: Mode }) { if (c.id !== this.host || this.state !== 'lobby') return; if (typeof m.map === 'string' && MAP_IDS.includes(m.map)) this.map = m.map; if (m.diff === 0 || m.diff === 1 || m.diff === 2) this.diff = m.diff; if (m.mode === 'classic' || m.mode === 'quick') this.mode = m.mode; this.lobby(); }
  private countdown() {
    if (this.state !== 'lobby') return;
    if (this.startIn > 0) { this.startIn--; this.lobby(); if (this.startIn === 0) try { this.start(); } catch (e) { return this.fail(e); } }
    for (const c of this.clients) if (c.lost && Date.now() - c.lost > 60000) this.leave(c);
  }
  lobby() { if (this.state !== 'lobby') return; for (const c of this.clients) send(c, { t: 'lobby', code: this.code, mode: this.mode, map: this.map, diff: this.diff, open: this.open, host: this.host, you: c.id, in: this.startIn, p: this.clients.map((q) => ({ id: q.id, name: q.name, team: q.team, animal: q.animal, skin: q.skin, ready: q.ready })) }); }

  // ------------------------------------------------------------ mačas
  start() {
    if (this.state === 'play') return; this.state = 'play'; this.startIn = -1; this.overAt = 0;
    const w = this.w = new World({ map: this.map, mode: this.mode, seed: this.opts.seed ?? Math.floor(Math.random() * 1e9), buyTime: this.opts.buyTime });
    const R = this.rnd = rng(this.opts.seed ?? Math.floor(Math.random() * 1e9)); this.evq = []; this.log = []; this.slain.clear(); this.lastSeen.clear();
    const mix = <T>(L: T[]) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
    const b = this.bots = new Bots(w, Math.floor(R() * 1e9)), total = Math.min(10, this.clients.length + (this.opts.bots ?? 10));
    const names = mix([...BOT_NAMES]); let bid = -100;
    for (const t of [0, 1] as const) {
      const mine = this.clients.filter((c) => c.team === t), used = new Set(mine.map((c) => c.animal).filter(Boolean));
      const free = mix(ANIMAL_IDS.filter((a) => !used.has(a))), size = t === (this.clients[0]?.team ?? 0) ? Math.floor(total / 2) : Math.ceil(total / 2);
      for (const c of mine) { c.animal ??= free.pop()!; w.add(c.id, c.name, t, c.animal, c.skin); }
      if (this.map === 'pamoka') continue;
      if (this.mode === 'range') { if (t === 1) this.dummies(w, b); continue; }
      for (let i = mine.length; i < size; i++) { const a = free.pop()!; b.addBot(w.add(bid--, names.pop()!, t, a, Math.floor(R() * 4), true), SKILLS[this.diff === 0 && mine.length ? 1 : this.diff]); }
    }
    w.mercy = this.diff === 0 ? 0.4 : 1;
    this.setup();
    w.start();
    for (const c of this.clients) { c.queue = []; c.credit = 0; c.ack = 0; this.sendStart(c); }
    this.loop();
  }
  lesson: Lesson | null = null;
  private setup() { if (this.map === 'pamoka') { const c = this.clients[0]; if (c) this.lesson = new Lesson(this.w!, this.bots!, c.id); } if (this.mode === 'range') for (const c of this.clients) { const p = this.w!.get(c.id)!; p.ult = p.ultMax; } }
  private dummies(w: World, _b: Bots) { let id = -100; for (const a of ['lion', 'bear', 'cobra', 'porcupine', 'eagle'] as AnimalId[]) { const p = w.add(id--, ANIMALS[a].name, 1, a, 0, true); p.on = true; } }
  private midJoin(c: Client) { // užima boto vietą
    const w = this.w!; const bot = w.players.find((p) => p.bot && p.team === c.team) ?? w.players.find((p) => p.bot);
    if (!bot) { this.sendStart(c); return; }
    this.rename(bot, c.id); bot.name = c.name; bot.bot = false; c.team = bot.team; c.animal = bot.animal; c.skin = bot.skin;
    this.sendStart(c); this.roster();
  }
  private rosterMsg() { const w = this.w!; return w.players.map((p) => ({ id: p.id, name: p.name, team: p.team, animal: p.animal, skin: p.skin, bot: p.bot ? 1 : 0 })); }
  roster() { const m = { t: 'roster', p: this.rosterMsg() }; for (const c of this.clients) send(c, m); }
  private sendStart(c: Client) { const w = this.w; if (!w) return this.lobby(); send(c, { t: 'start', you: c.id, code: this.code, mode: this.mode, map: this.map, tick: w.tick, win: w.win, p: this.rosterMsg(), broken: w.map.solids.filter((s) => s.dead).map((s) => s.id), ice: w.space.dyn }); }

  private loop() {
    this.next = performance.now();
    const run = () => {
      if (this.closed || this.state !== 'play') return;
      const now = performance.now(); let n = 0;
      if (this.paused) this.next = now + 1;
      while (this.next <= now && n++ < 12) { try { this.tick(); } catch (e) { return this.fail(e); } this.next += DT * 1000; if (this.state !== 'play') return; }
      if (now - this.next > 500) this.next = now;
      this.timer = setTimeout(run, Math.max(1, this.next - performance.now()));
    };
    run();
  }
  /** Klaida viename kambaryje uždaro tik jį – kiti kambariai žaidžia toliau. */
  fail(e: unknown) { console.error(`kambarys ${this.code} uždarytas dėl klaidos:`, e); for (const c of [...this.clients]) { send(c, { t: 'err', m: 'room' }); this.leave(c); send(c, { t: 'left' }); } this.close(); }
  onInput(c: Client, a: number[]) {
    if (a.length !== 7 || a.some((v) => typeof v !== 'number' || !Number.isFinite(v))) return;
    const [seq, b, mx, mz, yaw, pitch, rt] = a; if (seq <= c.ack || (c.queue.length && seq <= c.queue[c.queue.length - 1].seq)) return;
    if (c.queue.length > 40) c.queue.shift();
    c.queue.push({ seq, b: b & 511, mx: Math.max(-1, Math.min(1, mx)), mz: Math.max(-1, Math.min(1, mz)), yaw: wrap(yaw), pitch: Math.max(-1.5, Math.min(1.5, pitch)), rt });
  }
  tick() {
    const t0 = performance.now(), w = this.w!;
    for (const c of this.clients) {
      if (c.lost) { if (Date.now() - c.lost > 60000) this.leave(c); continue; }
      const p = w.get(c.id); if (!p) continue;
      // „kreditas“ riboja komandų skaičių iki tikro laiko – greičio sukčiavimas neįmanomas
      c.credit = Math.min(16, c.credit + 1.02);
      let n = c.queue.length > 5 ? 2 : 1;
      if (!c.queue.length) { if (++c.empty > 14) { w.input(p, noInput(p.yaw, p.pitch)); c.credit = Math.max(0, c.credit - 1); } }
      while (n-- > 0 && c.queue.length && c.credit >= 1) { const i = c.queue.shift()!; c.credit--; c.empty = 0; c.ack = i.seq; w.input(p, i); }
    }
    this.bots!.update();
    if (this.mode === 'range') this.range(w);
    w.step(); if (w.recast) { w.recast = false; this.roster(); } if (this.lesson) { this.lesson.update(); if (this.lesson.dirty) { this.lesson.dirty = false; this.roster(); } }
    if (w.tick % ticks(0.1) === 0) this.visCache.clear();
    if (w.ev.length) { for (const e of w.ev) { this.evq.push(e); if (e.k === 'kill' && (e.by as number) !== e.id) this.slain.set(e.id as number, { by: e.by as number, t: w.tick }); if (this.opts.local) { this.log.push({ tikas: w.tick, ...e }); if (this.log.length > 400) this.log.shift(); } } w.ev = []; }
    if (w.tick % NET === 0) { const ev = this.evq; this.evq = []; const base = this.shared(w); for (const c of this.clients) if (c.ws) this.snap(c, w, ev, base); }
    if (w.phase === 'end') { this.overAt += DT; if (this.overAt > 14 && !this.opts.local) this.finish(); }
    const ms = performance.now() - t0; this.stepMs = this.stepMs * 0.95 + ms * 0.05; if (this.opts.local) { this.stepLog.push(ms); if (this.stepLog.length > 600) this.stepLog.shift(); }
  }
  private range(w: World) {
    const spots = w.map.targets ?? [w.map.centre]; let i = 0;
    for (const p of w.players) if (p.bot) {
      const s = spots[i % spots.length], move = i % 2 === 1, k = Math.sin((w.tick / TICK) * 0.9 + i) * 3; i++;
      if (!p.alive) { continue; }
      if (p.hp < p.maxHp && p.hurtT > 3) p.hp = p.maxHp;
      if (dist2(p.x, p.z, s.x, s.z) > 9) { p.x = s.x; p.z = s.z; p.y = s.y; }
      const inp = noInput(Math.PI); if (move) { const dz = s.z + k - p.z; inp.mz = Math.max(-0.6, Math.min(0.6, -dz)); }
      w.input(p, inp);
    }
    for (const c of this.clients) { const p = w.get(c.id); if (p) { p.ult = p.ultMax; p.cdm = 0; p.cd = [0, 0, 0]; if (w.tick % TICK === 0 && p.alive) p.hp = Math.min(p.maxHp, p.hp + 10); } }
  }
  /** „Dar kartą“: kai to nori visi kambario žmonės, kitos rungtynės prasideda tuoj pat. */
  again(c: Client) { if (this.w?.phase !== 'end') return; c.again = true; if (this.clients.every((q) => q.again || q.lost)) this.finish(); }
  private finish() { this.state = 'lobby'; this.w = null; this.bots = null; for (const c of this.clients) { c.ready = !!c.again && !!c.animal; c.again = false; c.queue = []; } for (const c of [...this.clients]) if (c.lost) this.leave(c); if (!this.closed) { if (this.clients.length && this.clients.every((q) => q.ready)) this.start(); else this.lobby(); } }
  close() { this.closed = true; clearInterval(this.cd); if (this.timer) clearTimeout(this.timer); this.onEmpty(this); }

  // ------------------------------------------------------------ momentinė kopija klientui
  private shared(w: World) {
    const all = new Map<number, number[]>(); for (const p of w.players) all.set(p.id, packPlayer(p, w));
    const e = w.egg;
    return { all, g: [w.phase, +w.timer.toFixed(2), w.score[0], w.score[1], w.over ? 1 : 0, w.round, e.st, e.by, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), +e.t.toFixed(2), e.site, w.cap.own, +w.cap.prog.toFixed(3), e.team, +e.warm[0].toFixed(2), +e.warm[1].toFixed(2)] as (number | string)[] };
  }
  /** Priešo padėtis siunčiama tik tada, kai komanda jį tikrai gali pamatyti – „matymo pro sienas“ programoms nėra ko rodyti. */
  private visible(p: Player, q: Player, w: World) {
    if (w.teamSees[p.team].has(q.id)) return true;
    const key = p.id + ':' + q.id; const c = this.visCache.get(key); if (c !== undefined) return c;
    let v = false; const d = dist2(p.x, p.z, q.x, q.z);
    if (w.hidden(q, d)) v = d < 8; else if (d < 6) v = true;
    else {
      const e = ANIMALS[p.animal].eye, h = ANIMALS[q.animal].h * 0.7, f = dirOf(p.yaw, p.pitch), eye = { x: p.x, y: p.y + e, z: p.z };
      const back = w.space.ray(eye, { x: -f.x, y: -f.y, z: -f.z }, CAM[p.animal].d) - 0.2;
      const eyes = [{ x: eye.x - f.x * back, y: Math.max(0.2, eye.y - f.y * back), z: eye.z - f.z * back }, { x: p.x + p.vx * 0.3, y: p.y + e, z: p.z + p.vz * 0.3 }];
      const ts = [{ x: q.x, y: q.y + h, z: q.z }, { x: q.x + q.vx * 0.35, y: q.y + h, z: q.z + q.vz * 0.35 }];
      v = eyes.some((a) => ts.some((b) => w.space.clear(a, b)));
    }
    this.visCache.set(key, v); return v;
  }
  private snap(c: Client, w: World, ev: Record<string, unknown>[], base: { all: Map<number, number[]>; g: (number | string)[] }) {
    const p = w.get(c.id), team = p?.team ?? c.team, ps: number[][] = [], shown = new Set<number>();
    for (const q of w.players) {
      let v = q.team === team || w.phase === 'end' || !q.alive;
      if (!v) { v = !!p && p.alive ? this.visible(p, q, w) : w.teamSees[team].has(q.id); const k = c.id * 1000 + q.id; if (v) this.lastSeen.set(k, w.tick); else if (w.tick - (this.lastSeen.get(k) ?? -99) < ticks(0.25)) v = true; const s = this.slain.get(c.id); if (s && s.by === q.id && p && !p.alive && w.tick - s.t < ticks(3)) v = true; }
      const a = base.all.get(q.id)!;
      if (v) { shown.add(q.id); ps.push(a); } else ps.push([q.id, a[1] & 1]);
    }
    const x = p?.x ?? 0, z = p?.z ?? 0;
    const e = ev.filter((q) => {
      switch (q.k) {
        case 'snd': return q.id === c.id ? false : dist2(q.x as number, q.z as number, x, z) < (q.r as number) + 4;
        case 'dmg': return q.to === c.id || q.by === c.id || (shown.has(q.to as number) && !q.dot);
        case 'heal': return q.to === c.id || q.by === c.id;
        case 'atk': return shown.has(q.id as number) || dist2(w.get(q.id as number)?.x ?? 999, w.get(q.id as number)?.z ?? 999, x, z) < 45;
        case 'cast': return shown.has(q.id as number) || dist2(q.x as number, q.z as number, x, z) < 40;
        case 'blind': return q.id === c.id || q.by === c.id;
        default: return true;
      }
    });
    // spąstai priešams nerodomi, kol nesuveikė
    const zs = w.zones.filter((q) => q.kind !== 'sense' && (q.team === team || (q.kind !== 'trap' && q.kind !== 'mound') || dist2(q.x, q.z, x, z) < 3)).map((q) => [q.id, q.kind, q.team, +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2), q.r, +q.t.toFixed(2), q.dur, +q.yaw.toFixed(2), q.by]);
    const m: Record<string, unknown> = { t: 's', k: w.tick, a: c.ack, p: ps, j: w.proj.map((q) => [q.id, q.kind, +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2), +q.vx.toFixed(1), +q.vy.toFixed(1), +q.vz.toFixed(1), q.by]), z: zs, g: base.g };
    if (p) { m.me = packSelf(p); m.x = [+p.blindT.toFixed(2), p.drops, ...p.it, ...p.prev, +p.respawn.toFixed(1), +p.poisonT.toFixed(1)]; if (p.it[2] === 2 && p.alive && w.tick % ticks(0.5) < NET) m.sc = w.scent.filter((s) => s.team !== p.team && dist2(s.x, s.z, x, z) < 30).map((s) => [+s.x.toFixed(1), +s.z.toFixed(1), +((w.tick - s.t) / TICK).toFixed(1)]); }
    if (w.tick % ticks(0.5) < NET) m.st = w.players.map((q) => [q.id, q.k, q.d, q.a, q.team === team || w.phase === 'end' ? q.drops : -1, Math.round(q.dmgDone), ...(q.team === team ? q.it : [0, 0, 0])]);
    if (this.lesson) m.ls = this.lesson.pack();
    if (e.length) m.e = e;
    send(c, m);
  }
}
