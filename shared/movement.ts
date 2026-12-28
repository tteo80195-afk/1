import { ANIMALS, ENERGY, HOP, HOP_CD, type Animal, type AnimalId } from './animals.ts';
import { hypot, clamp, dirOf, DT, lerp, wrap, type V3 } from './math.ts';
import { STEP, type Solid, type Space } from './collision.ts';
import type { MapDef } from './maps/builder.ts';

export const B = { jump: 1, atk: 2, q: 4, e: 8, c: 16, x: 32, use: 64, walk: 128, hop: 256 } as const;

export interface Input { seq: number; b: number; mx: number; mz: number; yaw: number; pitch: number; rt?: number }
export const noInput = (yaw = 0, pitch = 0): Input => ({ seq: 0, b: 0, mx: 0, mz: 0, yaw, pitch });

/** Judėjimo ir laikmačių būsena – ją vienodai skaičiuoja serveris ir klientas (prognozė). */
export interface Body {
  animal: AnimalId;
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  yaw: number; pitch: number;
  ground: boolean; climb: boolean; glide: boolean; jumped: boolean; tired: boolean; // tired – liūtas išnaudojo sprintą
  fuel: number; mom: number; still: number;
  prevB: number;
  // priverstinis judėjimas (šuolis, taranas, nėrimas)
  dash: number; dvx: number; dvy: number; dvz: number; dashK: number; // dashK – gebėjimo eilė + 1
  roll: number; burrow: number; rear: number;
  // kovos laikmačiai
  atkCd: number; lock: number;
  cd: number[]; // Q E C
  ult: number; ultMax: number; ultT: number;
  // poveikiai
  slowT: number; slowA: number; stunT: number; rootT: number; hasteT: number; hasteA: number;
  cdm: number;     // gebėjimų atsistatymo daugiklis (priedas)
  carry: boolean;  // neša Saulės kiaušinį
  hop: number; hopCd: number; brace: number; tap: number; // atšokis, jo atsistatymas, įsitvirtinimas, kiek laikomas tylus ėjimas
  swing: number;   // likęs smūgio užmojis
  wind: number;    // užsimojimas prieš taraną
}
export interface Env {
  space: Space; map: MapDef;
  calm?: boolean;    // pamokos pradžia – be liūto sprinto
  freeze: boolean;   // pasiruošimas – gebėjimai ir atakos negalimi
}
export interface Hooks {
  hop?(brace: boolean): void;
  heave?(): void; // užmojo pradžia
  attack?(): void;
  cast?(slot: number): void;
  land?(v: number): void;
  jump?(): void;
  crash?(): void;
}

export function newBody(animal: AnimalId): Body {
  return {
    animal, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, ground: true, climb: false, glide: false, jumped: false, tired: false,
    fuel: 1, mom: 0, still: 0, prevB: 0, dash: 0, dvx: 0, dvy: 0, dvz: 0, dashK: 0, roll: 0, burrow: 0, rear: 0, atkCd: 0, lock: 0,
    cd: [0, 0, 0], ult: 0, ultMax: ENERGY.max, ultT: 0,
    slowT: 0, slowA: 0, stunT: 0, rootT: 0, hasteT: 0, hasteA: 0, cdm: 1, carry: false, wind: 0, swing: 0, hop: 0, hopCd: 0, brace: 0, tap: 0,
  };
}
export const bodyHeight = (p: Body) => {
  const a = ANIMALS[p.animal];
  return p.burrow > 0 ? 0.3 : p.rear > 0 && a.rear ? a.h + a.rear * 0.4 : p.roll > 0 ? 0.8 : a.h;
};

const inWater = (m: MapDef, p: Body) => {
  if (p.y > 0.2) return false;
  for (const w of m.water) if (p.x > w.x0 && p.x < w.x1 && p.z > w.z0 && p.z < w.z1) return true;
  return false;
};
const SOFT = new Set(['break', 'ice', 'barrier']);
const passBurrow = (s: Solid) => s.kind !== 'barrier' && s.ramp === undefined;

/** Taikymosi taškas: ant kameros spindulio, šalia peties. Taiklinukas visada sutampa su šūviu. */
export const SHOULDER = 0.65;
export function aimOrigin(p: Body, sp: Space): V3 {
  const a = ANIMALS[p.animal];
  const base = p.y + a.h * 0.55;
  const want = a.eye + (p.burrow > 0 ? -0.2 : 0);
  let up = p.y + want - base;
  const c: V3 = { x: p.x, y: base, z: p.z };
  const u = sp.ray(c, { x: 0, y: 1, z: 0 }, up + 0.15);
  up = Math.min(up, u - 0.15);
  c.y += up;
  const rx = -Math.sin(p.yaw), rz = Math.cos(p.yaw);
  const side = sp.ray(c, { x: rx, y: 0, z: rz }, SHOULDER + 0.2);
  const s = Math.max(0, Math.min(SHOULDER, side - 0.2));
  return { x: c.x + rx * s, y: c.y, z: c.z + rz * s };
}

export function moveSpeed(p: Body, env: Env, walk: boolean) {
  const a = ANIMALS[p.animal];
  let s = a.speed * (p.carry ? 0.85 : 1);
  if (a.sprint) s *= p.tired ? 0.79 : lerp(1, a.sprint, p.mom);
  if (a.fly && !p.ground && !p.climb) s = a.fly * (p.carry ? 0.85 : 1);
  if (p.hasteT > 0) s *= 1 + p.hasteA;
  if (p.slowT > 0) s *= 1 - p.slowA;
  if (walk) s *= 0.5;
  if (inWater(env.map, p)) s *= a.swim ?? 0.75;
  if (p.lock > 0) s *= 0.6;
  if (p.brace > 0) s *= 0.3;
  if (p.wind > 0) s *= 0.15;
  if (p.swing > 0 && a.atk.wind! >= 0.2) s *= 0.55; // sunkus užmojis pristabdo
  return s;
}

function launch(p: Body) {
  const ab = ANIMALS[p.animal].ab[1], v = ab.v, d = dirOf(p.yaw, clamp(p.pitch, -1.1, ab.id === 'dive' ? 0.6 : 0.45));
  p.dash = v.time; p.dashK = 2; p.ground = false; p.climb = false;
  p.dvx = d.x * v.speed; p.dvz = d.z * v.speed;
  p.dvy = ab.id === 'charge' || ab.id === 'smash' ? 0 : d.y * v.speed * 0.8 + v.up;
  p.vx = p.dvx; p.vz = p.dvz; p.vy = p.dvy;
}

/** Atšokis judėjimo kryptimi (be krypties – atgal). Nesaugo nuo žalos: gelbsti tik atstumas. Sunkieji įsitvirtina. */
function tryHop(p: Body, mx: number, mz: number, env: Env, h?: Hooks) {
  const a = ANIMALS[p.animal], H = HOP[p.animal]; if (env.freeze || p.hopCd > 0 || p.carry || p.lock > 0 || p.dash > 0 || p.roll > 0 || p.burrow > 0 || p.wind > 0 || p.rootT > 0 || (!p.ground && !p.climb && !a.fly && !a.hop)) return;
  p.hopCd = HOP_CD; p.swing = 0;
  if (!H.d) { p.brace = H.t; p.atkCd = Math.max(p.atkCd, 0.25); h?.hop?.(true); return; }
  const l = hypot(mx, mz), f = l > 0.1 ? mx / l : -1, s = l > 0.1 ? mz / l : 0, c = Math.cos(p.yaw), n = Math.sin(p.yaw), v = (H.d / H.t) * (p.slowT > 0 ? 1 - p.slowA : 1);
  p.hop = H.t; p.dvx = (c * f - n * s) * v; p.dvz = (n * f + c * s) * v; p.climb = false; p.atkCd = Math.max(p.atkCd, H.t + 0.25); if (a.hop) { p.vy = 2.4; p.ground = false; }
  h?.hop?.(false);
}

function tryCast(p: Body, slot: number, env: Env, h?: Hooks) {
  const a = ANIMALS[p.animal], ab = a.ab[slot];
  if (slot === 3) {
    if (p.ult < p.ultMax || p.ultT > 0 || p.carry) return; // nešėjas ypatingojo nenaudoja
    p.ult = 0; p.ultT = ab.v.dur ?? 0.1;
  } else {
    if (p.cd[slot] > 0) return;
    if (p.rootT > 0 && (ab.v.time ?? 0) > 0 && ab.v.speed) return; // prikaustytas nešoka
    p.cd[slot] = ab.cd * p.cdm;
  }
  p.swing = 0; p.lock = Math.max(p.lock, ab.cast ?? 0.1);
  p.atkCd = Math.max(p.atkCd, ab.cast ?? 0.1);
  if (a.rear) p.rear = 1;
  const v = ab.v;
  // gebėjimai, kurie patys judina kūną – čia, kad klientas juos matytų iškart
  if (slot === 1 && v.time) {
    if (ab.id === 'roll') p.roll = v.time;
    else if (ab.id === 'burrow') { p.burrow = v.time; p.y = Math.max(0, env.space.floor(p.x, p.z, 0.3, p.y + 0.1)); }
    else if (v.wind) p.wind = v.wind;
    else launch(p);
    p.lock = 0;
  }
  h?.cast?.(slot);
}

/** Bėgimas su svoriu: greitis įgyjamas ir prarandamas pagal gyvūno charakterį, posūkis – lanku. */
function run(p: Body, a: Animal, wx: number, wz: number, ml: number, speed: number, dt: number) {
  const full = a.fly && !p.ground ? a.fly : a.speed * (a.sprint ? 1 + (a.sprint - 1) * p.mom : 1), air = !p.ground && !p.climb;
  const c = air && a.fly ? FLY : a.mv, brake = (full * full) / (2 * c.brake) * dt; let v = hypot(p.vx, p.vz);
  if (air && !a.fly) { // ore krypties beveik nepakeisi
    const m = Math.min(12, (0.9 * full) / c.t90 * 0.35) * dt, dx = wx * speed - p.vx, dz = wz * speed - p.vz, dl = hypot(dx, dz); if (ml < 0.05) return; if (dl <= m) { p.vx += dx; p.vz += dz; } else { p.vx += (dx / dl) * m; p.vz += (dz / dl) * m; } return;
  }
  if (ml < 0.05) { const k = v <= brake ? 0 : (v - brake) / v; p.vx *= k; p.vz *= k; return; }
  const want = Math.atan2(wz, wx); let dir = v > 0.5 ? Math.atan2(p.vz, p.vx) : want; const d = wrap(want - dir), tv = speed * ml;
  if (Math.abs(d) > 1.9 && v > 1) v = Math.max(0, v - brake * 1.4); // priešinga kryptis – pirma stabdo
  else {
    const R = Math.max(0.12, c.turn * Math.pow(Math.min(1.3, v / full), 1.5)), w = Math.max(v / R, 2.2) * dt; dir += clamp(d, -w, w);
    if (v > tv) v = Math.max(tv, v - brake); else { const g = v < 0.45 * full ? (0.45 * full) / (0.2 * c.t90) : (0.45 * full) / (0.8 * c.t90); v = Math.min(tv, v + g * dt * Math.max(0, Math.cos(Math.min(1.5, Math.abs(d))))); }
  }
  p.vx = Math.cos(dir) * v; p.vz = Math.sin(dir) * v;
}
const FLY = { t90: 0.6, brake: 5, turn: 4 };

export function stepBody(p: Body, i: Input, env: Env, dt = DT, h?: Hooks) {
  const a = ANIMALS[p.animal], sp = env.space;
  p.yaw = i.yaw; p.pitch = clamp(i.pitch, -1.45, 1.45);
  const dec = (v: number) => (v > dt ? v - dt : 0);
  p.hopCd = dec(p.hopCd); p.brace = dec(p.brace);
  p.atkCd = dec(p.atkCd); p.lock = dec(p.lock); p.rear = dec(p.rear);
  for (let k = 0; k < 3; k++) p.cd[k] = dec(p.cd[k]);
  p.slowT = dec(p.slowT); p.hasteT = dec(p.hasteT); p.rootT = dec(p.rootT); p.ultT = dec(p.ultT);
  const stunned = p.stunT > 0; p.stunT = dec(p.stunT);
  let b = stunned ? 0 : i.b, mx = stunned ? 0 : i.mx, mz = stunned ? 0 : i.mz;
  let hop = false; // trumpai spustelėtas tylaus ėjimo klavišas – atšokis
  if (b & B.walk) p.tap += dt; else { hop = p.tap > 0 && p.tap < 0.2 && !stunned; p.tap = 0; }
  if (b & B.use) b &= ~B.atk; // imant ar dedant kiaušinį netyčinis spustelėjimas nieko nenutraukia
  const press = b & ~p.prevB; hop ||= !!(press & B.hop);
  p.prevB = b;
  if (p.rootT > 0) { mx = mz = 0; b &= ~B.jump; }

  if (stunned) p.hop = 0; else if (hop) tryHop(p, mx, mz, env, h);
  if (p.wind > 0) { p.wind = stunned ? 0 : dec(p.wind); if (p.wind === 0 && !stunned && p.rootT <= 0) launch(p); }
  if (!env.freeze && p.lock <= 0 && p.dash <= 0 && p.hop <= 0 && p.burrow <= 0 && p.wind <= 0) {
    if (press & B.q) tryCast(p, 0, env, h);
    else if (press & B.e) tryCast(p, 1, env, h);
    else if (press & B.c) tryCast(p, 2, env, h);
    else if (press & B.x) tryCast(p, 3, env, h);
  }
  if (p.swing > 0) { p.swing = stunned ? 0 : dec(p.swing); if (p.swing === 0 && !stunned) h?.attack?.(); }
  if (!env.freeze && (b & B.atk) && p.atkCd <= 0 && p.lock <= 0 && p.roll <= 0 && p.burrow <= 0 && p.wind <= 0 && !stunned) {
    p.atkCd = a.atk.rate; if (a.rear) p.rear = 0.9;
    if (a.atk.wind) { p.swing = a.atk.wind; h?.heave?.(); } else h?.attack?.();
  }

  // --- norimas greitis
  const ml = hypot(mx, mz);
  if (ml > 1) { mx /= ml; mz /= ml; }
  const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw);
  // mx – pirmyn, mz – į dešinę
  let wx = cy * mx - sy * mz, wz = sy * mx + cy * mz;
  let speed = moveSpeed(p, env, !!(b & B.walk));
  if (mx < -0.1) speed *= 0.85;
  const skip = p.burrow > 0 ? passBurrow : undefined;
  if (p.roll > 0) { p.roll = dec(p.roll); speed = a.ab[1].v.speed * (p.slowT > 0 ? 1 - p.slowA : 1); if (ml < 0.1) { wx = cy; wz = sy; } }
  if (p.burrow > 0) speed = a.ab[1].v.speed;

  const free = a.glide && p.ultT > 0;
  if (p.dash > 0) {
    p.dash = dec(p.dash);
    p.vx = p.dvx; p.vz = p.dvz;
    if (a.id === 'eagle') p.vy = p.dvy;
    if (p.dash === 0) { p.vx *= 0.45; p.vz *= 0.45; if (a.id === 'eagle') p.vy *= 0.3; }
  } else if (p.hop > 0) {
    const e = 0.5 + p.hop / HOP[p.animal].t; p.hop = dec(p.hop); p.vx = p.dvx * e; p.vz = p.dvz * e; /* staigi pradžia, minkšta pabaiga */ if (a.fly && !p.ground) p.vy = 0.4;
    if (p.hop === 0) { p.vx *= 0.1; p.vz *= 0.1; }
  } else if (a.hop && p.roll <= 0 && !p.climb) {
    // varlė juda tik šuoliais: ant žemės sustoja, susispaudžia ir vėl atsispiria
    if (p.ground) { const br = (a.speed * a.speed) / (2 * a.mv.brake) * dt, sp = hypot(p.vx, p.vz); if (sp <= br) p.vx = p.vz = 0; else { p.vx -= (p.vx / sp) * br; p.vz -= (p.vz / sp) * br; }
      if (ml > 0.15 && p.fuel >= 0.085 && !((b & B.jump) && !p.jumped)) { const q = b & B.walk ? 0.62 : 1; p.vx = wx * speed; p.vz = wz * speed; p.vy = 6.2 * q; p.ground = false; p.fuel = 0; h?.jump?.(); } }
    else { const m = 9 * dt, dx = wx * speed - p.vx, dz = wz * speed - p.vz, dl = hypot(dx, dz); if (ml > 0.1) { if (dl <= m) { p.vx += dx; p.vz += dz; } else { p.vx += (dx / dl) * m; p.vz += (dz / dl) * m; } } }
  } else run(p, a, wx, wz, Math.min(1, ml), speed, dt);
  // liūto sprintas: 3 s bėga, 2 s pavargęs
  if (a.sprint) {
    const go = !env.calm && mx > 0.6 && p.ground && !p.tired && !p.carry && p.slowT <= 0 && !(b & (B.walk | B.atk)) && hypot(p.vx, p.vz) > a.speed * 0.6;
    p.mom = go ? Math.min(1, p.mom + dt * 4) : p.ground ? Math.max(0, p.mom - dt * 4) : p.mom;
    if (go) p.fuel = Math.max(0, p.fuel - dt / 3); else if (p.ground) p.fuel = Math.min(1, p.fuel + dt / 2);
    if (p.fuel <= 0) p.tired = true; else if (p.fuel >= 1) p.tired = false;
  }
  p.still = hypot(p.vx, p.vz) < 0.4 && p.ground || (p.climb && Math.abs(p.vy) < 0.3) ? p.still + dt : 0;

  // --- vertikaliai
  const jump = !!(b & B.jump), jp = !!(press & B.jump);
  if (p.burrow > 0) { p.vy = 0; }
  else if (free) { // audros sparnai
    const ty = jump ? 6 : (b & B.walk) ? -6 : 0;
    p.vy += clamp(ty - p.vy, -30 * dt, 30 * dt);
    p.ground = false;
  } else {
    if (jump && !p.jumped && (p.ground || p.climb) && p.dash <= 0 && p.hop <= 0 && p.roll <= 0) {
      p.vy = a.jump * (p.climb ? 0.8 : 1);
      if (p.climb) { p.vx -= wx * 3; p.vz -= wz * 3; }
      if (a.hop && !p.climb && ml > 0.1) { p.vx = wx * speed; p.vz = wz * speed; }
      p.ground = false; p.climb = false; p.jumped = true; h?.jump?.();
    }
    else if (a.glide && jump && !p.ground && p.fuel > 0 && p.slowT <= 0 && p.dash <= 0) {
      p.vy = Math.min(5.2, p.vy + 34 * dt); p.fuel = Math.max(0, p.fuel - dt / 1.1);
    }
    if (!p.climb && !(p.dash > 0 && a.id === 'eagle')) p.vy -= 20 * dt;
    p.glide = !!a.glide && !p.ground && jump && p.vy < 0;
    if (p.glide && p.fuel <= 0 && !free) p.glide = false; // sparnai pavargo: ore iš viso ne ilgiau kaip 3 s
    if (p.glide && p.slowT <= 0) { p.vy = Math.max(p.vy, -1.7); if (!free) p.fuel = Math.max(0, p.fuel - dt / 3); }
    if (p.vy < -30) p.vy = -30;
  }
  if (!jump) p.jumped = false;

  // --- perkėlimas dalimis
  sp.soft = !!a.breaker && p.dash > 0;
  const hgt = bodyHeight(p);
  const dist = hypot(p.vx, p.vz) * dt;
  const n = Math.max(1, Math.ceil(dist / (a.r * 0.6)));
  let wall = false, crash = false;
  for (let k = 0; k < n; k++) {
    p.x += (p.vx * dt) / n; p.z += (p.vz * dt) / n;
    if (sp.push(p, a.r, p.y, hgt, skip)) {
      wall = true;
      const dn = p.vx * sp.hit.x + p.vz * sp.hit.z;
      if (dn < -6 && sp.hit.s && !SOFT.has(sp.hit.s.kind)) crash = true;
      if (dn < 0) { p.vx -= sp.hit.x * dn; p.vz -= sp.hit.z * dn; }
    }
    if (p.ground) { // sekame rampas ir laiptelius
      const f = sp.floor(p.x, p.z, a.r, p.y + STEP, skip);
      if (f > p.y - 0.35) p.y = f;
    }
  }
  // taranas, atsitrenkęs į mūrą, pats apsvaigsta
  if (crash && p.dash > 0 && a.ab[1].v.wall) { p.dash = 0; p.stunT = a.ab[1].v.wall; p.vx = p.vz = 0; h?.crash?.(); }
  p.x = clamp(p.x, 1, env.map.sx - 1); p.z = clamp(p.z, 1, env.map.sz - 1);

  // --- lipimas
  if (a.climb && p.dash <= 0 && p.rootT <= 0 && p.burrow <= 0) {
    const into = wall && wx * sp.hit.x + wz * sp.hit.z < -0.35 && ml > 0.2 && sp.hit.s?.kind !== 'barrier';
    if (into && !jp) {
      p.climb = true; p.ground = false; p.fuel = 0.25;
      p.vy = p.y + hgt < env.map.ceil ? a.climb * (p.slowT > 0 ? 1 - p.slowA : 1) : 0;
    } else if (p.climb) {
      // laikosi prie sienos, kol jos dar liečiasi
      const q = { x: p.x, z: p.z };
      if (!jp && sp.push(q, a.r + 0.12, p.y, hgt) && ml < 0.2) p.vy = 0;
      else { p.climb = false; if (p.vy > 2.2) p.vy = 2.2; }
    }
  }

  const oy = p.y;
  p.y += p.vy * dt;
  if (p.vy > 0) {
    const c = Math.min(sp.ceil(p.x, p.z, a.r * 0.8, oy + hgt), env.map.ceil + 0.8);
    if (p.y + hgt > c) { p.y = Math.max(0, c - hgt); p.vy = Math.min(p.vy, 0); }
  }
  const f = sp.floor(p.x, p.z, a.r, Math.max(oy, p.y) + (p.ground ? STEP : 0.12), skip);
  if (p.y <= f + 0.001 && p.vy <= 0.01) {
    const was = p.ground; if (!was && p.vy < -4) h?.land?.(-p.vy);
    p.y = f; p.vy = 0; p.ground = true; p.climb = false; p.glide = false;
    if (a.hop) p.fuel = !was ? 0 : Math.min(1, p.fuel + dt); else if (!a.sprint) p.fuel = Math.min(1, p.fuel + dt * 1.4);
  } else if (p.y > f + 0.02) p.ground = false;

  // --- išnirimas
  if (p.burrow > 0) {
    const last = p.burrow <= dt || ((press & (B.e | B.atk)) !== 0 && p.burrow < a.ab[1].v.time - 0.3);
    p.burrow = last ? 0 : p.burrow - dt;
    if (last) { surface(p, env); h?.cast?.(4); }
  }
  sp.soft = false;
}

/** Randa artimiausią laisvą vietą išnirti. */
export function surface(p: Body, env: Env) {
  const a = ANIMALS[p.animal], m = env.map;
  const ok = (x: number, z: number) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    if (ix < 1 || iz < 1 || ix >= m.sx - 1 || iz >= m.sz - 1 || !m.open[iz * m.sx + ix] || env.space.pit(x, z)) return false;
    const q = { x, z };
    return !env.space.push(q, a.r, 0, a.h) || hypot(q.x - x, q.z - z) < 0.3;
  };
  if (!ok(p.x, p.z)) {
    let best = 1e9, bx = p.x, bz = p.z;
    for (let r = 0.5; r < 12 && best > 1e8; r += 0.5) for (let k = 0; k < 16; k++) {
      const x = p.x + Math.cos((k / 8) * Math.PI) * r, z = p.z + Math.sin((k / 8) * Math.PI) * r;
      if (ok(x, z) && r < best) { best = r; bx = x; bz = z; }
    }
    p.x = bx; p.z = bz; p.y = 0;
  }
  env.space.push(p, a.r, p.y, a.h);
  p.vy = 3; p.ground = false;
}
