import { ANIMALS } from './animals.ts';
import { SKILLS, type Bots } from './bots.ts';
import { dist2, DT, wrap } from './math.ts';
import { noInput } from './movement.ts';
import { RULES, type Player, type World } from './world.ts';

/** Pamoka: vienas pasivaikščiojimas, vienas darbas ekrane. Kitas žingsnis prasideda tik atlikus. Pralaimėti neįmanoma. */
export const STEPS = ['eik', 'sok', 'pulk', 'trauktis', 'geba', 'paimk', 'nesk', 'saugok', 'baigta'] as const;
export type Step = (typeof STEPS)[number];
const START = { eik: 4, sok: 15, pulk: 28, trauktis: 38, geba: 42, paimk: 48, nesk: 54, saugok: 58, baigta: 58 } as Record<Step, number>;
const MID = 9, SLOW = 20;
export class Lesson {
  step = 0; prog = 0; at: [number, number] = [0, 0]; /** papildoma būsena tekstui: 1 – „dabar“ (meška pakėlė leteną, kiaušinis Lizde ir pan.) */ now = 0; dirty = false; times: number[] = []; private t0 = 0; private id = -200; private foe: Player | null = null; private wind = 0; private rest = 0; private tries = 0; private walked = 0; private near = false; private hopped = false; private sx = NaN;
  constructor(private w: World, private bots: Bots, private me: number) { w.script = true; }
  get name(): Step { return STEPS[this.step]; }
  private next() { const w = this.w; this.times.push(+((w.tick - this.t0) * DT).toFixed(1)); this.t0 = w.tick; this.step++; this.prog = 0; this.now = 0; if (this.foe) { w.remove(this.foe.id); this.bots.removeBot(this.foe.id); this.foe = null; } const p = w.get(this.me); if (p) p.hp = p.maxHp; w.ev.push({ k: 'lesson', s: this.step }); this.enter(); }
  private dummy(a: 'frog' | 'bear' | 'cobra' | 'porcupine', x: number, hp: number) { const p = this.w.add(this.id--, ANIMALS[a].name, 1, a, 0, true); this.w.spawn(p); this.dirty = true; p.x = x; p.z = MID; p.y = 0; p.yaw = Math.PI; p.hp = Math.min(p.maxHp, hp); this.foe = p; return p; }
  private enter() {
    const w = this.w;
    if (this.name === 'pulk') this.dummy('frog', 34, 70);
    else if (this.name === 'trauktis') { this.dummy('bear', 45, 999); this.rest = 1.2; this.tries = this.walked = 0; }
    else if (this.name === 'geba') this.dummy('porcupine', 51, 999);
    else if (this.name === 'paimk') { w.egg = { ...w.egg, st: 'ground', x: 56, y: 0, z: MID, by: -1, team: -1, warm: [0, 0], site: '', t: 0 }; w.ev.push({ k: 'egg', s: 'appear', x: 56, y: 0, z: MID }); }
    else if (this.name === 'saugok') {
      const me = w.get(this.me)!; w.egg.warm[me.team] = Math.max(w.egg.warm[me.team], RULES.warm - 9);
      const mate = w.add(this.id--, 'Beržas', me.team, 'bear', 1, true); w.spawn(mate); mate.x = 60; mate.z = MID + 3; this.bots.addBot(mate, SKILLS[1]);
      const e = w.add(this.id--, 'Snypštė', (1 - me.team) as 0 | 1, 'cobra', 1, true); w.spawn(e); e.x = 46; e.z = MID; e.yaw = 0; e.hp = 70; this.bots.addBot(e, SKILLS[0]); this.dirty = true;
    }
  }
  /** Po kiekvieno pasaulio žingsnio. */
  update() {
    const w = this.w, p = w.get(this.me); if (!p) return; w.env.calm = this.step < 4; const n = this.name, f = this.foe;
    if (Number.isNaN(this.sx)) this.sx = p.x;
    // kritęs ar partrenktas – grįžta į šio žingsnio pradžią
    if (p.y < -2.5 || !p.alive) { w.spawn(p); p.x = START[n]; p.z = MID; p.yaw = 0; p.hp = p.maxHp; w.ev.push({ k: 'lessonBack' }); }
    if (n !== 'saugok' && p.alive) { p.hp = Math.min(p.maxHp, p.hp + 40 * DT); }
    if (n !== 'baigta' && (w.tick - this.t0) * DT > SLOW) return this.skip(p, n); // niekas neužstringa
    if (n === 'eik') { this.at = [14, MID]; this.prog = Math.min(1, Math.abs(p.x - this.sx) / 6); if (this.prog >= 1) this.next(); }
    else if (n === 'sok') { this.at = [28, MID]; this.now = p.x > 16.5 && p.x < 23 ? 1 : 0; if (p.x > 26.4 && p.ground) this.next(); }
    else if (n === 'pulk' && f) { this.at = [f.x, f.z]; this.now = dist2(p.x, p.z, f.x, f.z) < 3.4 ? 1 : 0; this.prog = 1 - Math.max(0, f.hp) / 70; if (!f.alive) this.next(); else w.input(f, noInput(Math.PI)); }
    else if (n === 'trauktis' && f) this.bear(p, f);
    else if (n === 'geba' && f) {
      this.at = [f.x, f.z]; const d = dist2(p.x, p.z, f.x, f.z); this.now = d < 8 ? 1 : 0; w.input(f, noInput(Math.PI)); f.hp = f.maxHp; if (p.cd[1] > 2) p.cd[1] = 2;
      if (w.ev.some((e) => e.k === 'dmg' && e.by === p.id && e.how === 'pounce')) this.next();
    } else if (n === 'paimk') { this.at = [w.egg.x, w.egg.z]; this.now = dist2(p.x, p.z, w.egg.x, w.egg.z) < 1.8 ? 1 : 0; this.prog = p.useT / RULES.pick; if (w.egg.st === 'carried') this.next(); }
    else if (n === 'nesk') { const s = w.map.sites[0]; this.at = [s.x, s.z]; this.now = w.siteAt(p.x, p.z) ? 1 : 0; this.prog = p.useT / RULES.place; if (w.egg.st === 'ground') { this.at = [w.egg.x, w.egg.z]; this.now = 2; } if (w.egg.st === 'placed') this.next(); }
    else if (n === 'saugok') {
      const e = w.egg; this.at = [e.x, e.z]; if (e.st !== 'done' && (e.st !== 'placed' || e.team !== p.team)) { const s = w.map.sites[0]; w.egg = { ...e, st: 'placed', by: -1, team: p.team, x: s.x, y: 0, z: s.z, site: s.id }; for (const q of w.players) q.carry = false; }
      this.prog = Math.min(1, (e.warm[p.team] - (RULES.warm - 9)) / 9); if (e.st === 'done') this.next();
    }
  }
  /** Žingsnis truko per ilgai: padarome jį už žaidėją ir einame toliau. */
  private skip(p: Player, n: Step) {
    const w = this.w, to = STEPS[this.step + 1], s = w.map.sites[0]; if (to !== 'baigta' && START[to] > p.x) { p.x = START[to] - 1; p.z = MID; p.y = 0; p.vx = p.vy = p.vz = 0; p.ground = true; }
    if (n === 'paimk') { w.egg = { ...w.egg, st: 'carried', by: p.id, team: p.team }; p.carry = true; } if (n === 'nesk') { p.carry = false; w.egg = { ...w.egg, st: 'placed', by: -1, team: p.team, x: s.x, y: 0, z: s.z, site: s.id }; }
    this.next();
  }
  /** Meška lėtai pakyla ir trenkia letena į žemę; reikia laiku atsitraukti. */
  private bear(p: Player, f: Player) {
    const w = this.w, d = dist2(p.x, p.z, f.x, f.z), yaw = Math.atan2(p.z - f.z, p.x - f.x); this.at = [f.x, f.z]; f.hp = f.maxHp;
    const i = noInput(f.yaw + Math.max(-0.05, Math.min(0.05, wrap(yaw - f.yaw))));
    if (this.wind > 0) {
      this.wind -= DT; this.now = 1; if (p.hop > 0) this.hopped = true; f.lock = 0.2;
      if (this.wind <= 0) { // smūgis
        w.ev.push({ k: 'slam', x: f.x, z: f.z, r: 4.2, id: f.id }); this.rest = 1.5; this.now = 0;
        if (d < 4.2) { this.tries++; w.damage(p, 34, 'claw', f, { how: 'atk' }); w.knock(p, p.x - f.x, p.z - f.z, 7, 3); } else if (this.near) { if (this.hopped || ++this.walked >= 2) return this.next(); this.now = 2; } this.hopped = false;
        if (this.tries + this.walked >= 3) return this.next();
      }
    } else { if (!this.walked || this.rest <= 0) this.now = 0; this.rest -= DT; if (d > 3 && f.x > 36 && f.x < 48) i.mx = 0.45; if (this.rest <= 0 && d < 3.9) { this.wind = 1.1; this.near = true; w.ev.push({ k: 'tell', x: f.x, z: f.z, r: 4.2, t: 1.1, id: f.id }); } }
    this.prog = this.tries / 3; w.input(f, i);
  }
  pack() { return [this.step, +this.prog.toFixed(2), +this.at[0].toFixed(1), +this.at[1].toFixed(1), this.now]; }
}
