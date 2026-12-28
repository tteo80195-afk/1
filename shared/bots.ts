import { ANIMALS, HOP } from './animals.ts';
import { hypot, clamp, dist2, dirOf, DT, rng, TICK, ticks, wrap, yawTo, type Rng, type V3 } from './math.ts';
import { aimOrigin, B, noInput, SHOULDER, type Input } from './movement.ts';
import { navFor, type Nav } from './nav.ts';
import { RULES, type Player, type World } from './world.ts';

export interface Skill { react: number; err: number; turn: number; smart: number; dodge: number }
export const SKILLS: Skill[] = [
  { react: 0.7, err: 0.1, turn: 4, smart: 0.4, dodge: 0 },
  { react: 0.32, err: 0.04, turn: 8, smart: 0.8, dodge: 0.35 },
  { react: 0.18, err: 0.02, turn: 13, smart: 1, dodge: 0.6 },
];
interface Mem { x: number; y: number; z: number; t: number; vx: number; vz: number }

/** Vienos komandos bendra atmintis ir planas. */
class Squad {
  mem = new Map<number, Mem>();
  /** Kuriuo keliu kas eina (0 šiaurė, 1 vidurys, 2 pietūs) ir į kurį Lizdą nešame. */
  lane = new Map<number, number>(); nest = ''; nestAt = 0; go = 0; cede = false; back = false; brave = false; save = false; lead = false; slot = new Map<number, number>();
}

class Bot {
  yaw = 0; pitch = 0; tgt = -1; seenAt = 0; errA = 0; errB = 0; strafe = 1; strafeT = 0; thinkAt = 0;
  goal = -1; F: Float32Array | null = null; mask = -1; wp = 0; px = 0; pz = 0; stuck = 0; stuckT = 0; unT = 0;
  dodgeA = 0; dodgeT = 0; dodgeK = -1; sx = 0; sz = 0; sinceT = 0; shiftT = 0; waitT = 0; shift: V3 | null = null;
  look = 0; lookT = 0; cast = 0; castT = 0; castPitch: number | null = null; dest: V3 | null = null; hold = false; wpDone = false; fleeT = 0; fleeCd = 0; walkT = 0; lastAim = 0; lateT = -9999; hopT = 0;
  constructor(public id: number, public skill: Skill, public nav: Nav) {}
}

export class Bots {
  bots = new Map<number, Bot>(); squads: [Squad, Squad] = [new Squad(), new Squad()]; rnd: Rng;
  private round = -1; private phase = '';
  constructor(public w: World, seed = 7) { this.rnd = rng(seed); }
  addBot(p: Player, skill: Skill) { const b = new Bot(p.id, skill, navFor(this.w.map, this.w.space, p.animal, this.w.breakIdx)); b.yaw = p.yaw; this.bots.set(p.id, b); }
  removeBot(id: number) { this.bots.delete(id); }

  /** Kviečiama kartą per žingsnį prieš World.step(). */
  update() {
    const w = this.w;
    if (w.round !== this.round || (w.phase !== this.phase && w.phase === 'buy')) { this.round = w.round; this.newRound(); }
    this.phase = w.phase;
    if (w.tick % ticks(0.1) === 0) this.sense();
    // eilė kas žingsnį apsiverčia, kad nė viena komanda nebūtų visada pirma
    const all = [...this.bots]; if (w.tick & 1) all.reverse();
    for (const [id, b] of all) {
      const p = w.get(id); if (!p) { this.bots.delete(id); continue; }
      if (!p.alive) { w.input(p, noInput(b.yaw, 0)); continue; }
      const i = this.think(p, b); i.rt = w.tick; w.input(p, i);
    }
  }

  private newRound() {
    const w = this.w;
    for (const t of [0, 1] as const) {
      const s = this.squads[t] = new Squad();
      const mates = w.players.filter((p) => p.team === t);
      if (w.mode === 'classic') {
        // du–trys per vidurį, likę apeina šonais; lėčiausi eina tiesiausiai
        const order = [...mates].sort((a, b) => ANIMALS[a.animal].speed - ANIMALS[b.animal].speed), form = [[1, 1, 1, 0, 2], [1, 1, 0, 0, 2], [1, 1, 2, 2, 0], [1, 1, 1, 1, 0], [1, 1, 1, 1, 2]][Math.floor(this.rnd() * 5)];
        s.cede = this.rnd() < 0.35; s.brave = this.rnd() < 0.3;
        order.forEach((p, i) => { s.lane.set(p.id, form[i % 5]); s.slot.set(p.id, i); });
      }
      for (const p of mates) { const b = this.bots.get(p.id); if (b) { this.buy(p); b.wp = 0; b.wpDone = false; b.fleeT = b.fleeCd = 0; b.dest = null; b.goal = -1; b.F = null; b.tgt = -1; b.yaw = p.yaw; b.px = p.x; b.pz = p.z; b.hold = false; } }
    }
  }
  private buy(p: Player) {
    const w = this.w; if (w.mode !== 'classic' || w.phase !== 'buy') return;
    if (this.rnd() < 0.25 && w.round > 1 && p.drops < 6) return; // kartais pataupo
    w.autoBuy(p);
  }

  private sense() {
    const w = this.w;
    for (const t of [0, 1] as const) {
      const s = this.squads[t]; this.mood(t);
      for (const id of w.teamSees[t]) { const q = w.get(id); if (q?.alive) s.mem.set(id, { x: q.x, y: q.y, z: q.z, vx: q.vx, vz: q.vz, t: w.tick }); }
      for (const q of w.players) { // klausa
        if (!q.alive || q.team === t) continue;
        const R = q.shotT > 0.9 ? 22 : q.noise; if (!R) continue;
        for (const p of w.players) if (p.alive && p.team === t && dist2(p.x, p.z, q.x, q.z) < R) { const m = s.mem.get(q.id); if (!m || w.tick - m.t > ticks(0.7)) s.mem.set(q.id, { x: q.x + (this.rnd() - 0.5) * 3, y: q.y, z: q.z + (this.rnd() - 0.5) * 3, vx: 0, vz: 0, t: w.tick - ticks(0.3) }); break; }
      }
      for (const [id, m] of s.mem) { const q = w.get(id); if (!q || !q.alive || w.tick - m.t > 12 * TICK) s.mem.delete(id); }
    }
  }

  // ------------------------------------------------------------ tikslas
  /** Kiek priešų neseniai matyta ar girdėta netoli taško. */
  /** Komandos nuotaika: likę mažumoje traukiasi ir laukia progos, o kartais iš karto užleidžia vidurį ir rengia pasalą prie Lizdo. */
  private mood(t: 0 | 1) {
    const w = this.w, s = this.squads[t], e = w.egg; if (w.mode !== 'classic' || w.phase !== 'live') return;
    let A = 0, F = 0; for (const p of w.players) if (p.alive) { if (p.team === t) A++; else F++; }
    const theirs = e.st === 'placed' && e.team !== t ? RULES.warm - e.warm[e.team] : 99, behind = e.warm[t] <= e.warm[1 - t];
    if (s.cede && (e.st === 'placed' || (e.st === 'ground' && w.timer < RULES.live - RULES.eggAt - 9) || (e.st === 'carried' && e.team === t))) s.cede = false;
    // beviltiška: išsaugo save ir priedus kitam raundui
    const save = A <= F - (s.brave ? 3 : 2) && w.score[1 - t] < w.win - 1;
    s.back = !w.over && (save || ((A <= F - 2 || (A < F && A <= 3)) && theirs > 9 && !(behind && w.timer < 20)));
    s.save = save; s.lead = A > F; // turėdami persvarą neša kiaušinį, o ne vaikosi
  }
  private threat(t: 0 | 1, at: V3, r: number) { let n = 0; for (const m of this.squads[t].mem.values()) if (this.w.tick - m.t < 5 * TICK && dist2(m.x, m.z, at.x, at.z) < r) n++; return n; }
  private objective(p: Player, b: Bot): { at: V3; r: number; use?: boolean } {
    const w = this.w, s = this.squads[p.team], e = w.egg, id = p.id, c = w.map.centre, slot = s.slot.get(id) ?? 0;
    if (w.mode !== 'classic') { const k = id * 2.4; const rr = ANIMALS[p.animal].ai.far > 5 ? 5.4 : 3.5; return { at: { x: c.x + Math.cos(k) * rr, y: 0, z: c.z + Math.sin(k) * rr }, r: 1.6 }; }
    const mates = w.players.filter((q) => q.alive && q.team === p.team), foes = w.players.reduce((n, q) => n + (q.alive && q.team !== p.team ? 1 : 0), 0);
    const nearest = (x: number, z: number) => { let best = id, bd = 1e9; for (const q of mates) { const d = dist2(q.x, q.z, x, z) / ANIMALS[q.animal].speed - (q.useT > 0 ? 50 : 0) + (q.hp < q.maxHp * 0.3 ? 2 : 0) - (!q.bot && b.skill.smart < 0.9 && hypot(q.vx, q.vz) + q.useT > 1 && dist2(q.x, q.z, x, z) < 24 ? 4 : 0); if (d < bd) { bd = d; best = q.id; } } return best; };
    const dir = p.team ? -1 : 1, around = (at: V3, r: number, k = slot): V3 => this.pull(p, at, ring(at, r, k)), ring = (at: V3, r: number, k: number): V3 => { const a = (k / 5) * Math.PI * 2 + (p.team ? Math.PI : 0); return { x: at.x + Math.cos(a) * r, y: at.y, z: at.z + Math.sin(a) * r }; };
    // laimime laiku ir likome mažumoje – nebesikišame
    if (!w.over && w.timer < 12 && e.warm[p.team] > e.warm[1 - p.team] + 0.5 && e.st !== 'placed' && mates.length < foes) { const h = w.map.spawns[p.team]; return { at: { x: (h.x0 + h.x1) / 2 + dir * 2, y: 0, z: (h.z0 + h.z1) / 2 }, r: 3 }; }
    if (w.over) return { at: around(c, 3), r: 1.5 };
    const safe = !p.carry && !(e.st === 'placed' && e.team === p.team && this.threat(p.team, e, 14) === 0);
    if (s.back && safe) {
      if (e.st === 'ground' && this.threat(p.team, e, 14) === 0 && nearest(e.x, e.z) === id) return { at: e, r: 0.9, use: true };
      if (s.save) { const h = w.map.spawns[p.team]; return { at: around({ x: (h.x0 + h.x1) / 2 + dir * 4, y: 0, z: (h.z0 + h.z1) / 2 + (dir * (h.z1 - h.z0) * (((w.round * 3 + slot) % 5) - 2)) / 5 }, 1.5), r: 1.5 }; }
      const q = w.map.lanes[p.team][1]; return { at: around(q, 2.5), r: 1.5 };
    }
    if (s.cede) { const q = w.map.sites[(w.round + p.team) % 2], H = w.map.hold[q.id]; return { at: H[(slot + w.round) % H.length], r: 1.4 }; }
    if (e.st === 'none' || (!b.wpDone && e.st === 'ground')) {
      const ln = s.lane.get(id) ?? 1, wp = w.map.lanes[p.team][p.team ? 2 - ln : ln];
      if (!b.wpDone && (ln !== 1) && dist2(p.x, p.z, wp.x, wp.z) > 5) return { at: wp, r: 3 };
      b.wpDone = true;
      const side = ln === 1 ? 0 : (ln - 1) * 9; // laukiame savo pusėje, kol atsiras kiaušinis
      if (e.st === 'none') return { at: this.pull(p, { x: c.x - dir * 15, y: 0, z: c.z }, { x: c.x - dir * (ln === 1 ? 15 + (slot % 3) * 2 : 13), y: 0, z: c.z + dir * (side + ((slot * 5) % 3) * 3 - 3) }), r: 1.5 };
    }
    if (e.st === 'ground') return nearest(e.x, e.z) === id ? { at: e, r: 0.9, use: true } : { at: around(e, ANIMALS[p.animal].ai.far > 4 ? 7 : 4.5), r: 1.4 };
    const site = (k: string) => w.map.sites.find((q) => q.id === k)!, holds = (k: string) => w.map.hold[k];
    if (e.st === 'carried' && e.team === p.team) {
      const k = w.get(e.by)!;
      if (!s.nest || w.tick - s.nestAt > ticks(1.5)) { // renkamės saugesnį ir artimesnį Lizdą
        let best = s.nest, bs = 1e9; for (const q of w.map.sites) { const v = dist2(k.x, k.z, q.x, q.z) + this.threat(p.team, q, 15) * 9 - (q.id === s.nest ? 12 : 0) + (s.nest ? 0 : this.rnd() * 14); if (v < bs) { bs = v; best = q.id; } }
        s.nest = best; s.nestAt = w.tick;
      }
      const q = site(s.nest);
      if (k.id === id) return { at: { x: q.x + dir * (((w.round * 3) % 4) - 1.5), y: 0, z: q.z + dir * (((w.round * 5) % 3) - 1) }, r: 0.9, use: true };
      if (slot % 5 < 1 || dist2(k.x, k.z, q.x, q.z) < 9) { const L = holds(s.nest); return { at: L[(slot * 2 + w.round) % L.length], r: 1.5 }; } // dalis užima Lizdą iš anksto
      const dx = q.x - k.x, dz = q.z - k.z, l = hypot(dx, dz) || 1, sd = slot % 2 ? 2.5 : -2.5; return { at: this.pull(p, k, { x: k.x + (dx / l) * 4 - (dz / l) * sd, y: k.y, z: k.z + (dz / l) * 4 + (dx / l) * sd }), r: 1.6 }; // palyda
    }
    if (e.st === 'placed' && e.team === p.team) {
      const L = holds(e.site); if (slot === 0 || mates.length <= 2) return { at: around(e, 4.5), r: 1.4 };
      return { at: L[(slot + w.round) % L.length], r: 1.3 };
    }
    if (e.st === 'placed') {
      const left = RULES.warm - e.warm[e.team], gather = mates.filter((q) => dist2(q.x, q.z, e.x, e.z) < 22).length;
      if (!s.go && (gather >= Math.min(mates.length, 3) || left < 15)) s.go = w.tick;
      if (!s.go && dist2(p.x, p.z, e.x, e.z) < 17) return { at: p, r: 3 };
      return nearest(e.x, e.z) === id ? { at: e, r: 1.2, use: true } : { at: around(e, 4), r: 1.5 };
    }
    s.go = 0;
    // priešai neša: persekiojame matomą nešėją arba saugome Lizdus
    const m = s.mem.get(e.by); if (m && w.tick - m.t < 3 * TICK) return { at: { x: m.x + m.vx * 0.7, y: m.y, z: m.z + m.vz * 0.7 }, r: 1 };
    const L = w.map.sites[(slot + p.team) % 2] ?? w.map.sites[0], H = holds(L.id); return { at: H[(slot + w.round) % H.length], r: 1.5 };
  }

  /** Sargybinis nestovi kaip stulpas: kas 3–5 s ramybės pereina kelis metrus aplink savo vietą. */
  private patrol(p: Player, b: Bot, o: { at: V3; r: number; use?: boolean }): { at: V3; r: number; use?: boolean } {
    const t = this.w.tick; if (o.use || p.carry || p.useT > 0) { b.sinceT = t; b.shiftT = 0; return o; }
    if (dist2(p.x, p.z, b.sx, b.sz) > 1) { b.sx = p.x; b.sz = p.z; b.sinceT = t; }
    if (t - b.sinceT > ticks(3) + b.waitT) { for (let i = 0, k0 = this.rnd() * Math.PI * 2 + (p.team ? Math.PI : 0); i < 6; i++) { const k = k0 + i * 2.4, R = 2.2 + this.rnd() * 1.6; b.shift = this.pull(p, p, { x: p.x + Math.cos(k) * R, y: p.y, z: p.z + Math.sin(k) * R }); if (dist2(b.shift.x, b.shift.z, p.x, p.z) > 1.4 && dist2(b.shift.x, b.shift.z, o.at.x, o.at.z) < 5) break; } b.shiftT = t + ticks(2); b.sinceT = t; b.waitT = Math.floor(this.rnd() * ticks(2)); }
    return t < b.shiftT && b.shift && dist2(b.shift.x, b.shift.z, o.at.x, o.at.z) < 6 ? { at: b.shift, r: 0.7 } : o;
  }

  /** Taškas aplink ką nors neturi atsidurti sienoje ar už jos: traukiamas link centro, kol tarp jų laisva (kitaip botas apeitų visą namą). */
  private pull(p: Player, c: V3, at: V3): V3 {
    const w = this.w, r = ANIMALS[p.animal].r + 0.15, a = { x: c.x, y: c.y + 0.6, z: c.z }; for (const f of [1, 0.75, 0.5, 0.25]) { const x = c.x + (at.x - c.x) * f, z = c.z + (at.z - c.z) * f; const b = { x: x + Math.sign(at.x - c.x) * r, y: a.y, z: z + Math.sign(at.z - c.z) * r }; if (w.space.clear(a, b) && w.map.open[Math.floor(b.z) * w.map.sx + Math.floor(b.x)] && !w.space.pit(x, z)) return { x, y: at.y, z }; }
    return c;
  }
  // ------------------------------------------------------------ vienas botas
  private think(p: Player, b: Bot): Input {
    const w = this.w, a = ANIMALS[p.animal], s = this.squads[p.team], sk = b.skill, t = w.tick;
    const out: Input = { seq: 0, b: 0, mx: 0, mz: 0, yaw: b.yaw, pitch: b.pitch };
    if (w.phase === 'buy' && w.mode === 'classic') return out;
    // --- taikinys
    if (t >= b.thinkAt) {
      b.thinkAt = t + 8 + ((Math.abs(p.id) * 3) % 5);
      let best = -1, bs = 1e9;
      for (const q of w.players) {
        if (!q.alive || q.team === p.team) continue;
        const vis = w.sees(p, q); if (!vis) continue;
        const d = hypot(q.x - p.x, q.z - p.z, (q.y - p.y) * 1.5);
        let sc = d * (a.ai.far < 4 ? 1.6 : 1) + q.hp * 0.05 + (q.id === b.tgt ? -4 : 0) + (sk.smart < 0.5 && !q.bot ? 7 : (q.useT > 0 ? -12 : 0) + (q.carry ? -8 : 0)) + (q.id === p.coilTo ? -20 : 0); // lengvi botai naujoko tyčia nemedžioja
        if (a.ai.far < 4 && q.y > p.y + 2.5 && !a.climb) sc += 15;
        if (sc < bs) { bs = sc; best = q.id; }
      }
      if (best !== b.tgt) { if (best !== -1 && b.tgt === -1) b.seenAt = t; b.tgt = best; }
      b.errA = (this.rnd() + this.rnd() - 1) * sk.err * 2; b.errB = (this.rnd() + this.rnd() - 1) * sk.err * 1.4;
    }
    let q = b.tgt !== -1 ? w.get(b.tgt) : undefined; if (q && !q.alive) q = undefined;
    const ready = !!q && t - b.seenAt > sk.react * TICK;
    let wantYaw = b.yaw, wantPitch = 0, turn = sk.turn;
    const melee = a.atk.kind === 'melee';
    const D = q ? hypot(q.x - p.x, q.z - p.z) : 99;
    const obj = this.patrol(p, b, this.objective(p, b)), od = dist2(p.x, p.z, obj.at.x, obj.at.z);
    let go: V3 | null = null, stop = 1;

    // --- kiaušinio darbai
    let using = false;
    if (obj.use && w.egg.st !== 'done') {
      const st = w.egg.st, mine = st === 'carried' ? w.egg.by === p.id && !!w.siteAt(p.x, p.z) && od < 2.4 : od < 1.6 && Math.abs(p.y - w.egg.y) < 1.5;
      const hot = st === 'placed' && RULES.warm - w.egg.warm[1 - p.team] < 6;
      const danger = q && !hot && D < (st === 'ground' ? 7 : st === 'carried' ? 9 : 14);
      if (mine && (!danger || p.useT > 0.9)) { using = true; out.b |= B.use; }
    }

    // --- mūšis
    const last = w.egg.st === 'placed' && w.egg.team !== p.team && RULES.warm - w.egg.warm[1 - p.team] < 8;
    // sužeistas traukiasi atgauti kvapo, jei yra kam pridengti
    if (q && p.hp < p.maxHp * 0.3 && t > b.fleeCd && !last && !p.carry && !w.over && D < 14 && w.players.some((m) => m.alive && m.team === p.team && m.id !== p.id)) { b.fleeT = t + ticks(2 + this.rnd() * 2); b.fleeCd = t + ticks(11); }
    // vietinė mažuma – atsitraukiam prie savų, užuot puolę po vieną
    if (q && t > b.fleeCd && !last && !p.carry && !w.over && D < 15 && t % ticks(0.25) === 0) {
      let al = 0, fo = 0; for (const m of w.players) if (m.alive && m.team === p.team && dist2(m.x, m.z, p.x, p.z) < 13) al += 0.4 + (0.6 * m.hp) / m.maxHp; for (const [id, m] of s.mem) { const e = w.get(id); if (e && t - m.t < 2 * TICK && dist2(m.x, m.z, p.x, p.z) < 15) fo += 0.4 + (0.6 * e.hp) / e.maxHp; }
      const alive = w.players.reduce((n, m) => n + (m.alive && m.team === p.team ? 1 : 0), 0);
      if (fo > al + 0.7 && alive > 1 && this.rnd() < sk.smart) { b.fleeT = t + ticks(2.5 + this.rnd() * 1.5); b.fleeCd = b.fleeT + ticks(4); }
    }
    const flee = t < b.fleeT && !!q && D < 17;
    // pavadėlis: nesivaikome toli nuo tikslo
    const leash = !q || D < 5 || w.mode !== 'classic' || w.over || dist2(q.x, q.z, obj.at.x, obj.at.z) < (w.egg.st === 'none' || s.back || s.cede || (s.lead && w.egg.st !== 'placed') ? 7 : w.egg.st === 'placed' && w.egg.team === p.team ? 8 : 13);
    // liūtas ir raganosis ne pirmi lenda į ugnį: laukia, kol kovą pradės kas nors kitas, ir smogia iš šono
    const late = (a.id === 'lion' || a.id === 'rhino') && !last && !w.over && !p.carry && !!q && D > 5.5;
    if (late && t - b.lateT > ticks(9)) b.lateT = t;
    const wait = late && t - b.lateT < ticks(4) && p.hurtT > 1.5 && (() => { let al = 0, lead = false; for (const m of w.players) if (m.alive && m.team === p.team && m.id !== p.id) { al++; if (dist2(m.x, m.z, q!.x, q!.z) < D - 1 || m.hurtT < 1.5) lead = true; } return al > 0 && !lead; })();
    const engage = q && !using && !flee && !wait && (leash || (!melee && D < a.atk.range)) && !(obj.use && last && od < 8 && D > 5) && !(p.carry && D > 6);
    if (q) {
      const o = { x: p.x - Math.sin(b.yaw) * SHOULDER, y: p.y + a.eye, z: p.z + Math.cos(b.yaw) * SHOULDER };
      const sp = q.sph.length ? q.sph : [q.x, q.y + 0.5, q.z, 0.4, 0];
      const k = sp.length > 5 && !(sk.smart > 0.9 && (p.id + (t >> 7)) % 3 === 0) ? 5 : 0; // dažniausiai į kūną, kartais į galvą
      let tx = sp[k], ty = sp[k + 1], tz = sp[k + 2];
      const dd = hypot(tx - o.x, ty - o.y, tz - o.z);
      if (a.atk.kind === 'proj') { const tt = dd / a.atk.speed!; tx += q.vx * tt * sk.smart; tz += q.vz * tt * sk.smart; ty += 0.5 * a.atk.grav! * tt * tt; }
      const f = melee && D < 3 ? 0.4 : 1;
      wantYaw = yawTo(tx - o.x, tz - o.z) + b.errA * f; wantPitch = Math.atan2(ty - o.y, hypot(tx - o.x, tz - o.z)) + b.errB * f;
      const off = Math.abs(wrap(wantYaw - b.yaw));
      if (ready && (engage || flee || p.carry) && !using) {
        const reach = melee ? a.atk.range + ANIMALS[q.animal].r * 0.6 : a.id === 'chameleon' ? a.atk.range + 0.3 : a.atk.range * 0.95;
        if (dd < reach && off < (melee ? 0.5 : 0.12) && !(p.invisT > 0.5 && D > 7)) out.b |= B.atk;
        if (t >= b.castT && !wait) this.abilities(p, b, q, D, off, out);
      }
      if (engage) {
        b.strafeT -= DT; if (b.strafeT <= 0) { b.strafeT = 0.35 + this.rnd() * 0.8; b.strafe = this.rnd() < 0.5 ? -1 : 1; }
        const hurt = p.hp / p.maxHp;
        if (melee) {
          if (D > 1.7 + ANIMALS[q.animal].r * 0.4) { go = q; stop = 0.6; } else { out.mz = b.strafe * 0.6; out.mx = D < 1 ? -0.4 : 0.3; }
          if (go && D < 9 && Math.abs(q.y - p.y) < 1.2 && w.space.clear({ x: p.x, y: p.y + 0.6, z: p.z }, { x: q.x, y: q.y + 0.6, z: q.z })) { go = null; out.mx = 1; out.mz = b.strafe * (D > 4 ? 0.45 : 0.15); }
        } else {
          const n = a.ai.near, fr = a.ai.far;
          out.mz = b.strafe;
          if (D > fr && leash) { go = q; stop = fr; } else if (D < n) out.mx = -1; else out.mx = D > (n + fr) / 2 && hurt > 0.5 ? 0.4 : 0;
          if (go && w.space.clear(w.centre(p), w.centre(q))) { go = null; out.mx = 0.9; out.mz = b.strafe * 0.5; }
          if (a.glide && t % 180 < 120 && D > 3) out.b |= B.jump;
        }
      }
    }
    if (!engage && !using) {
      // artimas girdėtas ar matytas priešas
      let m: Mem | null = null, md = 1e9;
      for (const v of s.mem.values()) { const d = dist2(p.x, p.z, v.x, v.z); if (d < md && t - v.t < 5 * TICK) { md = d; m = v; } }
      const free = !obj.use && !p.carry && !flee;
      if (flee && q) { const h = w.map.spawns[p.team]; go = { x: (h.x0 + h.x1) / 2, y: 0, z: (h.z0 + h.z1) / 2 }; stop = 3; }
      else if (wait) { let c: Player | null = null, cd = 1e9; for (const e of w.players) if (e.alive && e.team === p.team && e.id !== p.id) { const d = dist2(e.x, e.z, p.x, p.z); if (d < cd) { cd = d; c = e; } } if (c && cd > 3) { go = c; stop = 2.5; } }
      else if (m && free && md < 6 + a.ai.aggr * 14 && melee && t - m.t < 3 * TICK && p.hp > p.maxHp * 0.3) { go = m; stop = 1.5; }
      else if (od > obj.r) { go = obj.at; stop = obj.r; }
      if (!q) {
        if (go) { /* žiūrime ten, kur einame – nustatoma žemiau */ }
        else if (m && md < 26) { wantYaw = yawTo(m.x - p.x, m.z - p.z); turn *= 0.7; }
        else {
          if (t > b.lookT) { b.lookT = t + 60 + Math.floor(this.rnd() * 120); let bl = 0; for (let k = 0; k < 7; k++) { const y = this.rnd() * Math.PI * 2, l = w.space.ray({ x: p.x, y: p.y + a.eye, z: p.z }, dirOf(y, 0), 30) * (0.6 + this.rnd() * 0.4); if (l > bl) { bl = l; b.look = y; } } }
          wantYaw = b.look; turn *= 0.4;
        }
        if (t >= b.castT) this.idleAbilities(p, b, obj, od, md, out);
      }
    }
    // priešas užsimojo sunkiam smūgiui: įgudęs botas spėja atšokti
    if (!using && !p.carry) for (const e of w.players) if (e.swing > 0 && e.alive && e.team !== p.team && e.swingK !== b.dodgeK && ANIMALS[e.animal].atk.wind! >= 0.2) {
      const d = dist2(e.x, e.z, p.x, p.z), rg = ANIMALS[e.animal].atk.range + a.r; if (d > rg + 0.4 || d < rg - 1.6 || Math.abs(wrap(Math.atan2(p.z - e.z, p.x - e.x) - e.yaw)) > 0.8 || t - e.swingK < (sk.dodge > 0.5 ? 6 : 9)) continue; // žmogaus dydžio reakcija
      b.dodgeK = e.swingK; if (this.rnd() < sk.dodge) { b.dodgeT = t + ticks(HOP[p.animal].d ? 0.24 : 0.05); b.dodgeA = Math.atan2(p.z - e.z, p.x - e.x); }
    }
    if (t < b.dodgeT) { go = null; const r = b.dodgeA - b.yaw; out.mx = Math.cos(r); out.mz = Math.sin(r); if (p.hopCd <= 0) out.b |= B.hop; }
    if (using) { out.mx = out.mz = 0; if (!q) { wantYaw = b.look; turn *= 0.3; } }

    // --- kelias
    if (go) {
      const st = this.steer(p, b, go, stop);
      if (st) {
        const wx = st.x - p.x, wz = st.z - p.z, my = yawTo(wx, wz);
        if (!q) { const f = b.F && b.goal >= 0 ? b.nav.next(b.nav.node(p.x, p.y, p.z), b.F, w.broken, 9, p.team === 1).i : -1; wantYaw = f >= 0 && dist2(b.nav.nx[f], b.nav.nz[f], p.x, p.z) > 1.5 ? yawTo(b.nav.nx[f] - p.x, b.nav.nz[f] - p.z) : my; wantPitch = st.brk ? 0 : 0; turn *= 0.8; }
        const rel = wrap(my - b.yaw);
        out.mx = Math.cos(rel); out.mz = Math.sin(rel);
        if (engage && !melee) out.mz += b.strafe * 0.3;
        const near = hypot(wx, wz);
        if (st.up && near < 1.9 && !(a.climb && st.y - p.y > 1.2)) out.b |= B.jump;
        if (p.climb && !st.up && st.y < p.y - 0.4 && t % 24 === 0) out.b |= B.jump; // netyčia užlipo – atsispiria nuo sienos
        if (a.glide && st.y > p.y + 0.3) out.b |= B.jump;
        if (st.brk) { if (!q) { wantYaw = my; } if (Math.abs(rel) < 0.6) out.b |= B.atk; }
        // sunkieji prieš posūkį pristabdo, varlė sutrumpina šuolį
        { const v = hypot(p.vx, p.vz), R = a.mv.turn * Math.pow(v / a.speed, 1.5), tn = v > 1 ? Math.abs(wrap(my - Math.atan2(p.vz, p.vx))) : 0; let k = 1; if (R > 1.2 && tn > 0.35 && near < R * 2.2) k = Math.max(0.3, 1 - tn * 0.75); if (a.hop) k = Math.min(1, Math.max(0.3, near / 3.2)); if (dist2(p.x, p.z, go.x, go.z) < a.mv.brake * 0.9) k = Math.min(k, 0.45); if (k < 1) { out.mx *= k; out.mz *= k; } }
        // liūtas įsibėgėjęs šuoliuoja
        if (!q && a.sprint && p.mom > 0.95 && p.ground && Math.abs(rel) < 0.15 && t > b.hopT && w.space.ray({ x: p.x, y: p.y + 0.7, z: p.z }, dirOf(my, 0), 9) > 8.5) { out.b |= B.jump; b.hopT = t + 120 + this.rnd() * 180; }
        // įstrigo?
        b.stuckT += DT;
        if (b.stuckT > 0.8) { if (dist2(p.x, p.z, b.px, b.pz) < 0.5 && !p.climb && p.stunT <= 0 && p.rootT <= 0) { b.stuck++; b.unT = 0.4; b.strafe = this.rnd() < 0.5 ? -1 : 1; } else b.stuck = 0; b.px = p.x; b.pz = p.z; b.stuckT = 0; }
        if (b.unT > 0) { b.unT -= DT; out.mz = b.strafe; if (b.stuck > 1) out.mx = -0.6; if (t % 16 < 4) out.b |= B.jump; }
      }
    } else b.stuckT = 0;
    // --- sukimasis
    const mt = turn * DT, dy = wrap(wantYaw - b.yaw);
    b.yaw = wrap(b.yaw + clamp(dy * (0.15 + sk.smart * 0.08), -mt, mt)); b.pitch += clamp((wantPitch - b.pitch) * 0.2, -mt, mt);
    out.yaw = b.yaw; out.pitch = b.pitch;
    if (b.castPitch !== null) { out.pitch = b.castPitch; b.castPitch = null; }
    return out;
  }

  private steer(p: Player, b: Bot, at: V3, stop: number): { x: number; y: number; z: number; brk: boolean; up: boolean } | null {
    const w = this.w; if (dist2(p.x, p.z, at.x, at.z) < stop && Math.abs(p.y - at.y) < 1.5) return null;
    if (!b.dest || dist2(b.dest.x, b.dest.z, at.x, at.z) > 1.5 || b.mask !== w.broken || !b.F) {
      b.goal = b.nav.node(at.x + (p.team ? 1e-3 : -1e-3), at.y, at.z); b.dest = { x: at.x, y: at.y, z: at.z }; b.mask = w.broken; b.F = b.goal >= 0 ? b.nav.field(b.goal, w.broken) : null;
    }
    if (!b.F) return null;
    const n = b.nav.node(p.x, p.y, p.z); if (n < 0) return null;
    if (n === b.goal || b.F[n] > 1e8) return { x: at.x, y: at.y, z: at.z, brk: false, up: at.y > p.y + 0.5 };
    const k = b.nav.next(n, b.F, w.broken, 4, p.team === 1), c = b.nav.pos(k.i); return { ...c, brk: k.brk, up: k.up };
  }

  /** Lanko kampas mestam gebėjimui. */
  private lob(d: number, dy: number, v: number, g: number, extra: number) { const k = v * v, r = k * k - g * (g * d * d + 2 * dy * k); return (r < 0 ? 0.7 : Math.atan2(k - Math.sqrt(r), g * d)) - extra; }

  private abilities(p: Player, b: Bot, q: Player, D: number, off: number, out: Input) {
    const w = this.w, a = ANIMALS[p.animal], sm = b.skill.smart; if (p.lock > 0 || p.dash > 0 || p.burrow > 0 || p.roll > 0) return;
    if (this.rnd() > sm * 0.2) return;
    const hp = p.hp / p.maxHp, dy = q.y - p.y, near = w.players.filter((e) => e.alive && e.team !== p.team && dist2(p.x, p.z, e.x, e.z) < 9 && Math.abs(e.y - p.y) < 3).length;
    const level = Math.abs(dy) < 1.3;
    const can = (k: number) => (k === 3 ? p.ult >= p.ultMax && p.ultT <= 0 && !p.carry : p.cd[k] <= 0);
    const use = (k: number, pitch?: number) => { out.b |= [B.q, B.e, B.c, B.x][k]; b.castT = w.tick + ticks(0.5); if (pitch !== undefined) b.castPitch = pitch; };
    const al = off < 0.3;
    const lobP = (k: number, g: number) => this.lob(D, dy - a.eye + 0.2, a.ab[k].v.speed, g, 0.12);
    switch (p.animal) {
      case 'lion':
        if (can(3) && D < 13) return use(3); if (can(1) && D > 3.2 && D < 7.5 && al && dy < 2) return use(1, clamp(dy * 0.1 + 0.05, 0, 0.4));
        if (can(2) && D < 7 && hp < 0.8) return use(2); if (can(0) && D < 10 && D > 1 && off < 0.5) return use(0); break;
      case 'cobra':
        if (can(3) && D > 4 && D < 30 && al) return use(3, Math.atan2(dy - a.eye + 0.1, D)); if (can(2) && D < 14 && off < 0.8) return use(2);
        if (can(1) && D < 4.6 && al && level) return use(1, 0); if (can(0) && D > 3 && D < 18 && al) return use(0, lobP(0, 16)); break;
      case 'anaconda':
        if (can(3) && (near >= 2 || (D < 7 && hp < 0.6))) return use(3); if (can(1) && D > 1.5 && D < 5.6 && al && level) return use(1, 0);
        if (can(2) && hp < 0.6) return use(2); if (can(0) && D < 3.6 && p.coilTo === -1) return use(0); break;
      case 'bear':
        if (can(3) && (near >= 2 || D < 6)) return use(3); if (can(2) && D < 7.5 && off < 0.4) return use(2); if (can(1) && D > 2.8 && D < 6.6 && al && level) return use(1, 0);
        if (can(0) && D > 5.5 && al && ((ANIMALS[q.animal].atk.kind !== 'melee' && D > 7) || hp < 0.4 || p.carry)) return use(0); break;
      case 'eagle':
        if (can(3) && D < 24) return use(3); if (can(0) && D < 6 && off < 0.6) return use(0); if (can(1) && D > 3 && D < 8.5 && al && (q.hp < 55 || hp > 0.7)) return use(1, clamp(Math.atan2(dy + 0.2 - a.h * 0.5, D), -1, 0.5));
        if (can(2) && this.rnd() < 0.2) return use(2); break;
      case 'porcupine':
        if (can(3) && D < 6) return use(3); if (can(2) && D > 9 && al) return use(2); if (can(1) && ((D > 3.5 && D < 9 && level && off < 0.2) || (hp < 0.35 && D < 5))) return use(1); if (can(0) && D < 6) return use(0); break;
      case 'rhino':
        if (can(3) && D > 4 && D < 22 && al && level) return use(3); if (can(2) && hp < 0.95) return use(2); if (can(0) && D < 4.6) return use(0); if (can(1) && D > 3.5 && D < 11 && off < 0.15 && level && w.space.ray(w.centre(p), dirOf(b.yaw, 0), D) >= D - 0.6) return use(1, 0); break;
      case 'chameleon':
        if (can(3) && near >= 1) return use(3); if (can(1) && D > 5 && D < 14 && off < 0.1) return use(1); if (can(0) && D > 4 && D < 16 && al) return use(0, lobP(0, 14)); if (can(2) && (hp < 0.5 || D > 14)) return use(2); break;
      case 'frog': {
        const miss = w.players.reduce((n, m) => n + (m.alive && m.team === p.team ? m.maxHp - m.hp : 0), 0);
        if (can(3) && miss > 160) return use(3); if (can(1) && w.players.some((m) => m.alive && m.team === p.team && m.hp < m.maxHp * 0.7 && dist2(m.x, m.z, p.x, p.z) < 4)) return use(1);
        if (can(2) && D > 2 && D < 16 && al) return use(2, lobP(2, 15)); if (can(0) && D > 9 && hp < 0.5 && al) return use(0, this.lob(D * 0.5, 0, 19, 15, 0.12)); break;
      }
      case 'mole':
        if (can(3) && D < 18 && al && q.y < 2.5) return use(3); if (can(1) && D > 4 && D < 14) return use(1); if (can(0) && D < 4) return use(0); if (can(2)) return use(2); break;
    }
  }
  private idleAbilities(p: Player, b: Bot, obj: { at: V3; use?: boolean }, od: number, md: number, out: Input) {
    const w = this.w; if (this.rnd() > 0.025 * b.skill.smart || p.lock > 0 || w.phase !== 'live') return;
    const can = (k: number) => p.cd[k] <= 0, use = (k: number) => { out.b |= [B.q, B.e, B.c, B.x][k]; b.castT = w.tick + ticks(0.7); };
    const holding = od < 3, siteNear = w.map.sites.some((s) => dist2(p.x, p.z, s.x, s.z) < 16);
    switch (p.animal) {
      case 'porcupine': case 'mole':
        if (can(0) && (holding || (w.egg.st === 'placed' && siteNear)) && !w.zones.some((z) => z.by === p.id && dist2(z.x, z.z, p.x, p.z) < 4)) return use(0);
        if (p.animal === 'mole' && can(2) && md < 26) return use(2); break;
      case 'eagle': if (can(2) && siteNear && md < 30) return use(2); break;
      case 'chameleon': if (can(2) && siteNear && !holding && md < 22) return use(2); break;
      case 'frog': if (can(1) && w.players.some((m) => m.alive && m.team === p.team && m.hp < m.maxHp * 0.75 && dist2(m.x, m.z, p.x, p.z) < 4)) return use(1);
        if (can(0) && siteNear && p.team === w.egg.team && md < 24) { b.castPitch = 0.1; return use(0); } break;
      case 'rhino': if (can(2) && md < 14) return use(2); break;
      case 'bear': if (can(0) && holding && w.egg.st === 'placed' && w.egg.team === p.team && md < 24 && md > 8) return use(0); break; // užtveria priėjimą prie Lizdo
    }
  }
}
void aimOrigin;
