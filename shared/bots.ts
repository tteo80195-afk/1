import { ANIMALS } from './animals.ts';
import { clamp, dist2, dirOf, DT, rng, TICK, wrap, yawTo, type Rng, type V3 } from './math.ts';
import { aimOrigin, B, noInput, SHOULDER, type Input } from './movement.ts';
import { navFor, type Nav } from './nav.ts';
import type { Player, World } from './world.ts';

export interface Skill { react: number; err: number; turn: number; smart: number }
export const SKILLS: Skill[] = [
  { react: 0.55, err: 0.075, turn: 5, smart: 0.45 },
  { react: 0.32, err: 0.04, turn: 8, smart: 0.8 },
  { react: 0.18, err: 0.02, turn: 13, smart: 1 },
];
interface Mem { x: number; y: number; z: number; t: number; vx: number; vz: number }
interface Plan { site: 'A' | 'B'; route: Map<number, number>; go: boolean; since: number; fake: boolean }

/** Vienos komandos bendra atmintis ir planas. */
class Squad {
  mem = new Map<number, Mem>();
  plan: Plan = { site: 'A', route: new Map(), go: false, since: 0, fake: false };
  posts = new Map<number, { site: 'A' | 'B' | 'mid'; p: V3 }>();
  alert: { site: 'A' | 'B'; t: number } | null = null;
}

class Bot {
  yaw = 0; pitch = 0; tgt = -1; seenAt = 0; errA = 0; errB = 0; strafe = 1; strafeT = 0; thinkAt = 0;
  goal = -1; F: Float64Array | null = null; mask = -1; wp = 0; px = 0; pz = 0; stuck = 0; stuckT = 0; unT = 0;
  look = 0; lookT = 0; cast = 0; castT = 0; castPitch: number | null = null; dest: V3 | null = null; hold = false; bait = 0; walkT = 0; lastAim = 0; hopT = 0;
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
    if (w.tick % 3 === 0) this.sense();
    for (const [id, b] of this.bots) {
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
        s.plan.site = this.rnd() < 0.5 ? 'A' : 'B';
        const split = this.rnd() < 0.35, main = Math.floor(this.rnd() * 3), R = w.map.routes[s.plan.site].length;
        mates.forEach((p, i) => s.plan.route.set(p.id, (split ? main + (i % 2) : main) % R));
        const order = this.rnd() < 0.5 ? ['A', 'B', 'A', 'B', 'mid'] : ['B', 'A', 'mid', 'A', 'B'];
        const used: Record<string, number> = {};
        mates.forEach((p, i) => { const k = order[i % 5] as 'A' | 'B' | 'mid'; const L = w.map.hold[k], n = used[k] ?? Math.floor(this.rnd() * L.length); used[k] = n + 1; s.posts.set(p.id, { site: k, p: L[n % L.length] }); });
      }
      for (const p of mates) { const b = this.bots.get(p.id); if (b) { this.buy(p); b.wp = 0; b.dest = null; b.goal = -1; b.F = null; b.tgt = -1; b.yaw = p.yaw; b.px = p.x; b.pz = p.z; b.hold = false; } }
    }
  }
  private buy(p: Player) {
    const w = this.w; if (w.mode !== 'classic' || w.phase !== 'buy') return;
    const lost = w.lossStreak[p.team], eco = p.money < 1700 && w.round > 2 && lost > 0;
    if (eco) { w.buy(p, 'a1'); return; }
    if (p.money >= 1500) w.buy(p, 'a2'); else w.buy(p, 'a1');
    const list = this.rnd() < 0.5 ? ['q', 'c'] : ['c', 'q'];
    for (const k of list) w.buy(p, k);
    if (p.money > 3200) w.buy(p, 'f2'); else if (p.money > 1500) w.buy(p, 'f1');
    if (p.money > 900) w.buy(p, 'p1');
    w.buy(p, 'q');
  }

  private sense() {
    const w = this.w;
    for (const t of [0, 1] as const) {
      const s = this.squads[t]; let nA = 0, nB = 0;
      for (const id of w.teamSees[t]) { const q = w.get(id); if (q?.alive) s.mem.set(id, { x: q.x, y: q.y, z: q.z, vx: q.vx, vz: q.vz, t: w.tick }); }
      for (const q of w.players) { // klausa
        if (!q.alive || q.team === t) continue;
        const R = q.shotT > 0.9 ? 26 : q.noise; if (!R) continue;
        for (const p of w.players) if (p.alive && p.team === t && dist2(p.x, p.z, q.x, q.z) < R) { const m = s.mem.get(q.id); if (!m || w.tick - m.t > 20) s.mem.set(q.id, { x: q.x + (this.rnd() - 0.5) * 3, y: q.y, z: q.z + (this.rnd() - 0.5) * 3, vx: 0, vz: 0, t: w.tick - 10 }); break; }
      }
      for (const [id, m] of s.mem) { const q = w.get(id); if (!q || !q.alive || w.tick - m.t > 12 * TICK) { s.mem.delete(id); continue; } if (w.tick - m.t < 2 * TICK) for (const site of w.map.sites) if (dist2(m.x, m.z, site.x, site.z) < 22) { const n = w.egg.by === id ? 2 : 1; if (site.id === 'A') nA += n; else nB += n; } }
      if (w.mode === 'classic' && t !== w.attacker) { if (nA >= 2 && nA > nB) s.alert = { site: 'A', t: w.tick }; else if (nB >= 2 && nB > nA) s.alert = { site: 'B', t: w.tick }; else if (s.alert && w.tick - s.alert.t > 10 * TICK) s.alert = null; }
    }
  }

  // ------------------------------------------------------------ tikslas
  private objective(p: Player, b: Bot): { at: V3; r: number; use?: boolean } {
    const w = this.w, s = this.squads[p.team], e = w.egg, id = p.id;
    if (w.mode !== 'classic') { const c = w.map.centre, k = id * 2.4; const rr = ANIMALS[p.animal].ai.far > 5 ? 5.4 : 3.5; return { at: { x: c.x + Math.cos(k) * rr, y: 0, z: c.z + Math.sin(k) * rr }, r: 1.6 }; }
    if (p.team === w.attacker) {
      if (e.st === 'ground') { // artimiausias paima
        let best = id, bd = 1e9; for (const q of w.players) if (q.alive && q.team === p.team) { const d = dist2(q.x, q.z, e.x, e.z); if (d < bd) { bd = d; best = q.id; } }
        if (best === id) return { at: e, r: 0.4 };
      }
      const st = e.st === 'placed' ? (e.site as 'A' | 'B') : s.plan.site, site = w.map.sites.find((q) => q.id === st)!;
      if (e.st === 'placed') { const L = w.map.hold[st]; const near = L.map((q, i) => ({ q, i, d: dist2(q.x, q.z, e.x, e.z) })).sort((x, y) => x.d - y.d); return { at: near[(id * 7) % Math.min(4, near.length)].q, r: 1.2 }; }
      const R = w.map.routes[st][s.plan.route.get(id) ?? 0];
      if (b.wp < R.length) {
        const g = R[b.wp], off = { x: g.x + ((id * 5) % 3) - 1, y: g.y, z: g.z + ((id * 3) % 3) - 1 };
        if (dist2(p.x, p.z, off.x, off.z) < 3) {
          if (b.wp < R.length - 1) b.wp++;
          else if (s.plan.go) b.wp++;
          else { // renkamės prieš veržimąsi
            if (!s.plan.since) s.plan.since = w.tick;
            const al = w.players.filter((q) => q.alive && q.team === p.team), nr = al.filter((q) => { const r = w.map.routes[st][s.plan.route.get(q.id) ?? 0]; const f = r[r.length - 1]; return dist2(q.x, q.z, f.x, f.z) < 9; });
            if (nr.length >= al.length - 1 || w.tick - s.plan.since > 9 * TICK || w.timer < 45) s.plan.go = true;
          }
        }
        return { at: off, r: 1 };
      }
      if (e.by === id) return { at: { x: site.x + ((w.round * 3) % 4) - 2, y: 0, z: site.z + ((w.round * 5) % 4) - 2 }, r: 1, use: true };
      const L = w.map.hold[st]; return { at: L[(id * 3 + w.round) % L.length], r: 1.5 };
    }
    // sergėtojai
    if (e.st === 'placed') {
      let best = id, bd = 1e9, gather = 0, al = 0;
      for (const q of w.players) if (q.alive && q.team === p.team) { al++; const d = dist2(q.x, q.z, e.x, e.z); if (d < 20) gather++; const dd = d - (q.useT > 0 ? 100 : 0); if (dd < bd) { bd = dd; best = q.id; } }
      const go = gather >= al || e.t < 24;
      if (!go && dist2(p.x, p.z, e.x, e.z) < 18) return { at: p, r: 3 };
      if (best === id) return { at: e, r: 1.3, use: true };
      const a = id * 2.1; return { at: { x: e.x + Math.cos(a) * 5, y: e.y, z: e.z + Math.sin(a) * 5 }, r: 1.5 };
    }
    const post = s.posts.get(id); if (!post) return { at: p, r: 1 };
    if (s.alert && post.site !== s.alert.site) { // persikelia dalis komandos
      const others = [...s.posts].filter(([q, v]) => v.site !== s.alert!.site && w.get(q)?.alive).map(([q]) => q);
      if (others.indexOf(id) < Math.max(1, others.length - 1) || w.tick % 900 > 600) { const L = w.map.hold[s.alert.site]; return { at: L[id % L.length], r: 1.5 }; }
    }
    return { at: post.p, r: 0.9 };
  }

  // ------------------------------------------------------------ vienas botas
  private think(p: Player, b: Bot): Input {
    const w = this.w, a = ANIMALS[p.animal], s = this.squads[p.team], sk = b.skill, t = w.tick;
    const out: Input = { seq: 0, b: 0, mx: 0, mz: 0, yaw: b.yaw, pitch: b.pitch };
    if (w.phase === 'buy' && w.mode === 'classic') return out;
    // --- taikinys
    if (t >= b.thinkAt) {
      b.thinkAt = t + 4 + ((p.id * 3) % 3);
      let best = -1, bs = 1e9;
      for (const q of w.players) {
        if (!q.alive || q.team === p.team) continue;
        const vis = w.sees(p, q); if (!vis) continue;
        const d = Math.hypot(q.x - p.x, q.z - p.z, (q.y - p.y) * 1.5);
        let sc = d * (a.ai.far < 4 ? 1.6 : 1) + q.hp * 0.05 + (q.id === b.tgt ? -4 : 0) + (q.useT > 0 ? -12 : 0) + (q.id === p.coilTo ? -20 : 0);
        if (a.ai.far < 4 && q.y > p.y + 2.5 && !a.climb) sc += 15;
        if (sc < bs) { bs = sc; best = q.id; }
      }
      if (best !== b.tgt) { if (best >= 0 && b.tgt < 0) b.seenAt = t; b.tgt = best; }
      b.errA = (this.rnd() + this.rnd() - 1) * sk.err * 2; b.errB = (this.rnd() + this.rnd() - 1) * sk.err * 1.4;
    }
    let q = b.tgt >= 0 ? w.get(b.tgt) : undefined; if (q && !q.alive) q = undefined;
    const ready = !!q && t - b.seenAt > sk.react * TICK;
    let wantYaw = b.yaw, wantPitch = 0, turn = sk.turn;
    const melee = a.atk.kind === 'melee';
    const D = q ? Math.hypot(q.x - p.x, q.z - p.z) : 99;
    const obj = this.objective(p, b), od = dist2(p.x, p.z, obj.at.x, obj.at.z);
    let go: V3 | null = null, stop = 1;

    // --- kiaušinio darbai
    let using = false;
    if (obj.use && w.egg.st !== 'done') {
      const mine = p.team === w.attacker ? w.egg.by === p.id && !!w.siteAt(p.x, p.z) && od < 2.4 : od < 1.9 && Math.abs(p.y - w.egg.y) < 1.5;
      const danger = q && D < 16 && !(p.team !== w.attacker && w.egg.t < 9);
      if (mine && (!danger || p.useT > RULE_COMMIT)) { using = true; out.b |= B.use; }
    }

    // --- mūšis
    const engage = q && !using && !(obj.use && w.egg.st === 'placed' && w.egg.t < 8 && od < 8 && D > 5);
    if (q) {
      const o = { x: p.x - Math.sin(b.yaw) * SHOULDER, y: p.y + a.eye, z: p.z + Math.cos(b.yaw) * SHOULDER };
      const sp = q.sph.length ? q.sph : [q.x, q.y + 0.5, q.z, 0.4, 0];
      const k = sp.length > 5 && !(sk.smart > 0.9 && (p.id + (t >> 6)) % 3 === 0) ? 5 : 0; // dažniausiai į kūną, kartais į galvą
      let tx = sp[k], ty = sp[k + 1], tz = sp[k + 2];
      const dd = Math.hypot(tx - o.x, ty - o.y, tz - o.z);
      if (a.atk.kind === 'proj') { const tt = dd / a.atk.speed!; tx += q.vx * tt * sk.smart; tz += q.vz * tt * sk.smart; ty += 0.5 * a.atk.grav! * tt * tt; }
      const f = melee && D < 3 ? 0.4 : 1;
      wantYaw = yawTo(tx - o.x, tz - o.z) + b.errA * f; wantPitch = Math.atan2(ty - o.y, Math.hypot(tx - o.x, tz - o.z)) + b.errB * f;
      const off = Math.abs(wrap(wantYaw - b.yaw));
      if (ready && engage) {
        const reach = melee ? a.atk.range + ANIMALS[q.animal].r * 0.6 : a.id === 'chameleon' ? a.atk.range + 0.3 : a.id === 'porcupine' ? 17 : 34;
        if (dd < reach && off < (melee ? 0.5 : 0.12) && !(p.invisT > 0.5 && D > 7)) out.b |= B.atk;
        if (t >= b.castT) this.abilities(p, b, q, D, off, out);
      }
      if (engage) {
        b.strafeT -= DT; if (b.strafeT <= 0) { b.strafeT = 0.35 + this.rnd() * 0.8; b.strafe = this.rnd() < 0.5 ? -1 : 1; }
        const hurt = p.hp / a.hp;
        if (melee) {
          if (D > 1.7 + ANIMALS[q.animal].r * 0.4) { go = q; stop = 0.6; } else { out.mz = b.strafe * 0.6; out.mx = D < 1 ? -0.4 : 0.3; }
          if (go && D < 9 && Math.abs(q.y - p.y) < 1.2 && w.space.clear({ x: p.x, y: p.y + 0.6, z: p.z }, { x: q.x, y: q.y + 0.6, z: q.z })) { go = null; out.mx = 1; out.mz = b.strafe * (D > 4 ? 0.45 : 0.15); }
        } else {
          const n = a.ai.near, fr = a.ai.far;
          out.mz = b.strafe;
          if (D > fr) { go = q; stop = fr; } else if (D < n) out.mx = -1; else out.mx = D > (n + fr) / 2 && hurt > 0.5 ? 0.4 : 0;
          if (go && w.space.clear(w.centre(p), w.centre(q))) { go = null; out.mx = 0.9; out.mz = b.strafe * 0.5; }
          if (a.glide && t % 90 < 50 && D > 6) out.b |= B.jump;
          if (a.hop && t > b.hopT && p.ground) { b.hopT = t + 25 + Math.floor(this.rnd() * 40); out.b |= B.jump; }
        }
      }
    }
    if (!engage && !using) {
      // artimas girdėtas ar matytas priešas
      let m: Mem | null = null, md = 1e9;
      for (const v of s.mem.values()) { const d = dist2(p.x, p.z, v.x, v.z); if (d < md && t - v.t < 5 * TICK) { md = d; m = v; } }
      const free = !(obj.use) && (p.team === w.attacker || w.mode !== 'classic' ? true : od < 14);
      if (m && free && md < 6 + a.ai.aggr * 14 && melee && t - m.t < 3 * TICK && p.hp > a.hp * 0.3) { go = m; stop = 1.5; }
      else if (od > obj.r) { go = obj.at; stop = obj.r; }
      if (!q) {
        if (go) { /* žiūrime ten, kur einame – nustatoma žemiau */ }
        else if (m && md < 26) { wantYaw = yawTo(m.x - p.x, m.z - p.z); turn *= 0.7; }
        else {
          if (t > b.lookT) { b.lookT = t + 30 + Math.floor(this.rnd() * 60); let bl = 0; for (let k = 0; k < 7; k++) { const y = this.rnd() * Math.PI * 2, l = w.space.ray({ x: p.x, y: p.y + a.eye, z: p.z }, dirOf(y, 0), 30) * (0.6 + this.rnd() * 0.4); if (l > bl) { bl = l; b.look = y; } } }
          wantYaw = b.look; turn *= 0.4;
        }
        if (t >= b.castT) this.idleAbilities(p, b, obj, od, md, out);
      }
    }
    if (using) { out.mx = out.mz = 0; if (!q) { wantYaw = b.look; turn *= 0.3; } }

    // --- kelias
    if (go) {
      const st = this.steer(p, b, go, stop);
      if (st) {
        const wx = st.x - p.x, wz = st.z - p.z, my = yawTo(wx, wz);
        if (!q) { const f = b.F && b.goal >= 0 ? b.nav.next(b.nav.node(p.x, p.y, p.z), b.F, w.broken, 9).i : -1; wantYaw = f >= 0 && dist2(b.nav.nx[f], b.nav.nz[f], p.x, p.z) > 1.5 ? yawTo(b.nav.nx[f] - p.x, b.nav.nz[f] - p.z) : my; wantPitch = st.brk ? 0 : 0; turn *= 0.8; }
        const rel = wrap(my - b.yaw);
        out.mx = Math.cos(rel); out.mz = Math.sin(rel);
        if (engage && !melee) out.mz += b.strafe * 0.3;
        const near = Math.hypot(wx, wz);
        if (st.up && near < 1.9 && !(a.climb && st.y - p.y > 1.2)) out.b |= B.jump;
        if (a.hop && st.up && !p.ground && p.vy < 2 && st.y > p.y) out.b |= (t % 2 ? B.jump : 0);
        if (a.glide && st.y > p.y + 0.3) out.b |= B.jump;
        if (st.brk) { if (!q) { wantYaw = my; } if (Math.abs(rel) < 0.6) out.b |= B.atk; }
        // liūtas šuoliuoja, varlė šokuoja, erelis sklendžia
        if (!q && a.pounce && p.mom > 0.95 && p.ground && Math.abs(rel) < 0.15 && t > b.hopT && w.space.ray({ x: p.x, y: p.y + 0.7, z: p.z }, dirOf(my, 0), 9) > 8.5) { out.b |= B.jump; b.hopT = t + 60 + this.rnd() * 90; }
        // įstrigo?
        b.stuckT += DT;
        if (b.stuckT > 0.8) { if (dist2(p.x, p.z, b.px, b.pz) < 0.5 && !p.climb && p.stunT <= 0 && p.rootT <= 0) { b.stuck++; b.unT = 0.4; b.strafe = this.rnd() < 0.5 ? -1 : 1; } else b.stuck = 0; b.px = p.x; b.pz = p.z; b.stuckT = 0; }
        if (b.unT > 0) { b.unT -= DT; out.mz = b.strafe; if (b.stuck > 1) out.mx = -0.6; if (t % 8 < 2) out.b |= B.jump; }
      }
    } else b.stuckT = 0;
    // --- sukimasis
    const mt = turn * DT, dy = wrap(wantYaw - b.yaw);
    b.yaw = wrap(b.yaw + clamp(dy * (0.28 + sk.smart * 0.14), -mt, mt)); b.pitch += clamp((wantPitch - b.pitch) * 0.35, -mt, mt);
    out.yaw = b.yaw; out.pitch = b.pitch;
    if (b.castPitch !== null) { out.pitch = b.castPitch; b.castPitch = null; }
    return out;
  }

  private steer(p: Player, b: Bot, at: V3, stop: number): { x: number; y: number; z: number; brk: boolean; up: boolean } | null {
    const w = this.w; if (dist2(p.x, p.z, at.x, at.z) < stop && Math.abs(p.y - at.y) < 1.5) return null;
    if (!b.dest || dist2(b.dest.x, b.dest.z, at.x, at.z) > 1.5 || b.mask !== w.broken || !b.F) {
      b.goal = b.nav.node(at.x, at.y, at.z); b.dest = { x: at.x, y: at.y, z: at.z }; b.mask = w.broken; b.F = b.goal >= 0 ? b.nav.field(b.goal, w.broken) : null;
    }
    if (!b.F) return null;
    const n = b.nav.node(p.x, p.y, p.z); if (n < 0) return null;
    if (n === b.goal || b.F[n] > 1e8) return { x: at.x, y: at.y, z: at.z, brk: false, up: at.y > p.y + 0.5 };
    const k = b.nav.next(n, b.F, w.broken, 4), c = b.nav.pos(k.i); return { ...c, brk: k.brk, up: k.up };
  }

  /** Lanko kampas mestam gebėjimui. */
  private lob(d: number, dy: number, v: number, g: number, extra: number) { const k = v * v, r = k * k - g * (g * d * d + 2 * dy * k); return (r < 0 ? 0.7 : Math.atan2(k - Math.sqrt(r), g * d)) - extra; }

  private abilities(p: Player, b: Bot, q: Player, D: number, off: number, out: Input) {
    const w = this.w, a = ANIMALS[p.animal], sm = b.skill.smart; if (p.lock > 0 || p.dash > 0 || p.burrow > 0 || p.roll > 0) return;
    if (this.rnd() > sm * 0.35) return;
    const hp = p.hp / a.hp, dy = q.y - p.y, near = w.players.filter((e) => e.alive && e.team !== p.team && dist2(p.x, p.z, e.x, e.z) < 9 && Math.abs(e.y - p.y) < 3).length;
    const level = Math.abs(dy) < 1.3;
    const can = (k: number) => (k === 3 ? p.ult >= p.ultMax && p.ultT <= 0 : p.ch[k] > 0 && p.cd[k] <= 0);
    const use = (k: number, pitch?: number) => { out.b |= [B.q, B.e, B.c, B.x][k]; b.castT = w.tick + 14; if (pitch !== undefined) b.castPitch = pitch; };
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
        if (can(2) && hp < 0.6) return use(2); if (can(0) && D < 3.6 && p.coilTo < 0) return use(0); break;
      case 'bear':
        if (can(3) && (near >= 2 || D < 6)) return use(3); if (can(2) && D < 7.5 && off < 0.4) return use(2); if (can(1) && D > 2.8 && D < 6.6 && al && level) return use(1, 0);
        if (can(0) && D > 13 && hp < 0.6 && al) return use(0); break;
      case 'eagle':
        if (can(3) && D < 24) return use(3); if (can(0) && D < 6 && off < 0.6) return use(0); if (can(1) && D > 3 && D < 8.5 && al && (q.hp < 55 || hp > 0.7)) return use(1, clamp(Math.atan2(dy + 0.2 - a.h * 0.5, D), -1, 0.5));
        if (can(2) && this.rnd() < 0.2) return use(2); break;
      case 'porcupine':
        if (can(3) && D < 6) return use(3); if (can(2) && D > 9 && al) return use(2); if (can(1) && ((D > 6 && D < 13 && level) || (hp < 0.35 && D < 5))) return use(1); if (can(0) && D < 6) return use(0); break;
      case 'rhino':
        if (can(3) && D > 4 && D < 22 && al && level) return use(3); if (can(2) && hp < 0.95) return use(2); if (can(0) && D < 4.6) return use(0); if (can(1) && D > 3.5 && D < 11 && off < 0.15 && level) return use(1, 0); break;
      case 'chameleon':
        if (can(3) && near >= 1) return use(3); if (can(1) && D > 5 && D < 14 && off < 0.1) return use(1); if (can(0) && D > 4 && D < 16 && al) return use(0, lobP(0, 14)); if (can(2) && (hp < 0.5 || D > 14)) return use(2); break;
      case 'frog': {
        const miss = w.players.reduce((n, m) => n + (m.alive && m.team === p.team ? ANIMALS[m.animal].hp - m.hp : 0), 0);
        if (can(3) && miss > 160) return use(3); if (can(1) && w.players.some((m) => m.alive && m.team === p.team && m.hp < ANIMALS[m.animal].hp * 0.7 && dist2(m.x, m.z, p.x, p.z) < 4)) return use(1);
        if (can(2) && D > 2 && D < 16 && al) return use(2, lobP(2, 15)); if (can(0) && D > 9 && hp < 0.5 && al) return use(0, this.lob(D * 0.5, 0, 19, 15, 0.12)); break;
      }
      case 'mole':
        if (can(3) && D < 18 && al && q.y < 2.5) return use(3); if (can(1) && D > 4 && D < 14) return use(1); if (can(0) && D < 4) return use(0); if (can(2)) return use(2); break;
    }
  }
  private idleAbilities(p: Player, b: Bot, obj: { at: V3; use?: boolean }, od: number, md: number, out: Input) {
    const w = this.w; if (this.rnd() > 0.05 * b.skill.smart || p.lock > 0 || w.phase !== 'live') return;
    const can = (k: number) => p.ch[k] > 0 && p.cd[k] <= 0, use = (k: number) => { out.b |= [B.q, B.e, B.c, B.x][k]; b.castT = w.tick + 20; };
    const holding = od < 3, siteNear = w.map.sites.some((s) => dist2(p.x, p.z, s.x, s.z) < 16);
    switch (p.animal) {
      case 'porcupine': case 'mole':
        if (can(0) && (holding || (w.egg.st === 'placed' && siteNear)) && !w.zones.some((z) => z.by === p.id && dist2(z.x, z.z, p.x, p.z) < 4)) return use(0);
        if (p.animal === 'mole' && can(2) && md < 26) return use(2); break;
      case 'eagle': if (can(2) && siteNear && (p.team === w.attacker || md < 30)) return use(2); break;
      case 'chameleon': if (can(2) && siteNear && !holding && md < 22) return use(2); break;
      case 'frog': if (can(1) && w.players.some((m) => m.alive && m.team === p.team && m.hp < ANIMALS[m.animal].hp * 0.75 && dist2(m.x, m.z, p.x, p.z) < 4)) return use(1);
        if (can(0) && siteNear && p.team === w.attacker && w.egg.st !== 'placed') { b.castPitch = 0.1; return use(0); } break;
      case 'rhino': if (can(2) && md < 14) return use(2); break;
    }
  }
}
const RULE_COMMIT = 2.2;
void aimOrigin;
