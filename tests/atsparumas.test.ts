import { afterEach, describe, expect, it } from 'vitest';
import { Hub } from '../shared/hub.ts';
import { stepBody, B, type Input } from '../shared/movement.ts';
import { wrap } from '../shared/math.ts';
import { packSelf, unpackSelf } from '../shared/protocol.ts';
import type { Client, Conn, Room } from '../shared/room.ts';

type Msg = Record<string, unknown>;
const conn = () => { const got: Msg[] = []; let dead = false; return { got, get dead() { return dead; }, kill: () => { dead = true; }, up: () => true, send: (m: unknown) => void got.push(m as Msg) } as Conn & { got: Msg[]; dead: boolean }; };
const hubs: Hub[] = []; const mk = () => { let n = 0; const h = new Hub(() => 'z' + n++ + Math.random()); hubs.push(h); return h; };
const hold = (r: Room) => { (r as unknown as { next: number }).next = 1e15; return r; }; // laiką varome patys
const go = (h: Hub, o: Msg = {}, c = h.hello(conn(), { name: 'A' })) => { h.handle(c, { t: 'play', go: true, mode: 'classic', map: 'coast', animal: 'lion', ...o }); hold(c.room!); return c; };
const live = (c: Client) => { const r = c.room!; while (r.w!.phase !== 'live') r.tick(); return r; };
afterEach(() => { for (const h of hubs.splice(0)) for (const r of [...h.rooms.values()]) r.close(); });

describe('piktavališkos žinutės', () => {
  it('prototipo raktai nepraeina kaip gyvūnas, žemėlapis ar lygis', () => {
    const h = mk(), c = h.hello(conn(), { name: 'A' }); h.handle(c, { t: 'play', diff: 'constructor' }); const r = c.room!;
    for (const a of ['constructor', '__proto__', 'toString', 5, null, {}]) h.handle(c, { t: 'pick', animal: a }); expect(c.animal).toBe(null);
    for (const m of ['constructor', 'range', 'pamoka', 7]) h.handle(c, { t: 'cfg', map: m, diff: 'length' }); expect(['coast', 'ice', 'jungle']).toContain(r.map); expect(r.diff).toBe(1);
    const d = h.hello(conn(), { name: 'B' }); h.handle(d, { t: 'play', go: true, animal: 'constructor' }); expect(d.room!.w!.players.length).toBe(10);
  });
  it('milžiniškas posūkis neužšaldo serverio', () => {
    expect(Math.abs(wrap(1e300))).toBeLessThan(7); expect(wrap(7)).toBeCloseTo(7 - Math.PI * 2); expect(wrap(-4)).toBeCloseTo(Math.PI * 2 - 4); expect(wrap(3)).toBe(3);
    const h = mk(), c = go(h), r = live(c), p = r.w!.get(c.id)!; r.onInput(c, [1, 0, 0, 0, 1e300, 1e9, 0]); for (let i = 0; i < 60; i++) r.tick(); expect(Math.abs(p.yaw)).toBeLessThan(4); expect(p.sph.every(Number.isFinite)).toBe(true);
  });
  it('„pasiruošęs“ ir vardo keitimas mačo metu niekam nerodo laukiamojo', () => {
    const h = mk(), c = go(h), k = c.ws as ReturnType<typeof conn>; k.got.length = 0; h.handle(c, { t: 'ready', v: true }); h.handle(c, { t: 'name', name: 'Kitas' }); expect(k.got.some((m) => m.t === 'lobby')).toBe(false); expect(c.room!.state).toBe('play');
  });
});

describe('sugrįžimas', () => {
  const walk = (r: Room, c: Client, from: number) => { const p = r.w!.get(c.id)!, x = p.x, z = p.z; for (let i = 0; i < 60; i++) { r.onInput(c, [from + i, 0, 1, 0, p.team ? Math.PI : 0, 0, r.w!.tick]); r.tick(); } return Math.hypot(p.x - x, p.z - z); };
  it('perkrovus puslapį veikėjas iškart klauso (komandų numeriai vėl nuo 1)', () => {
    const h = mk(), c = go(h), r = live(c); expect(walk(r, c, 1000)).toBeGreaterThan(3); h.close(c, c.ws!); const d = h.hello(conn(), { name: 'A', token: c.token }); expect(d).toBe(c); expect(walk(r, c, 1)).toBeGreaterThan(1);
  });
  it('dingus ryšiui vieta grąžinama dar nepastebėjus senos jungties, bet kopijuotas langas jos neatima', () => {
    const h = mk(), c = go(h), old = c.ws as ReturnType<typeof conn>; expect(h.hello(conn(), { name: 'X', token: c.token })).not.toBe(c); expect(old.dead).toBe(false);
    const n = conn(); expect(h.hello(n, { name: 'A', token: c.token, again: true })).toBe(c); expect(old.dead).toBe(true); h.close(c, old); expect(c.ws).toBe(n); expect(c.room).not.toBe(null);
  });
  it('išėjus ir sugrįžus pagal kodą nelieka dviejų kūnų tuo pačiu numeriu', () => {
    const h = mk(), a = go(h), r = a.room!, b = h.hello(conn(), { name: 'B' }); h.handle(b, { t: 'join', code: r.code }); expect(r.w!.players.filter((p) => p.id === b.id).length).toBe(1);
    h.handle(b, { t: 'leave' }); expect(r.w!.players.some((p) => p.id === b.id)).toBe(false); h.handle(b, { t: 'join', code: r.code }); const ids = r.w!.players.map((p) => p.id); expect(new Set(ids).size).toBe(10); expect(ids.filter((i) => i === b.id).length).toBe(1);
    const p = r.w!.get(b.id)!; live(a); const x = p.x; for (let i = 0; i < 120; i++) r.tick(); expect(Math.abs(p.x - x)).toBeLessThan(1);
  });
});

describe('taisyklių kraštai', () => {
  it('nešėjui žuvus bedugnėje kiaušinis grįžta į centrą', () => {
    const h = mk(), c = go(h, { map: 'ice' }), w = live(c).w!, p = w.get(c.id)!, q = w.space.pits[0]; p.x = (q.x0 + q.x1) / 2; p.z = (q.z0 + q.z1) / 2; p.y = -3; w.dropEgg(p); expect(w.egg.y).toBeGreaterThan(-1); expect(w.egg.x).toBe(w.map.centre.x);
  });
  it('greitame režime gyvūnas pasikeičia tik atgimstant, senos zonos dingsta', () => {
    const h = mk(), c = go(h, { mode: 'quick', animal: 'cobra' }), r = c.room!, w = r.w!; for (let i = 0; i < 60; i++) r.tick(); const p = w.get(c.id)!, free = (['lion', 'bear', 'eagle', 'frog', 'mole', 'rhino', 'anaconda', 'porcupine', 'chameleon'] as const).find((a) => !w.players.some((q) => q.team === p.team && q.animal === a))!;
    p.hp = 1; h.handle(c, { t: 'pick', animal: free }); expect(p.animal).toBe('cobra'); expect(p.hp).toBe(1); w.damage(p, 999, 'claw', w.enemies(p.team)[0], { how: 'atk' }); expect(p.alive).toBe(false); for (let i = 0; i < 300 && !p.alive; i++) r.tick(); expect(p.animal).toBe(free); expect(Number.isFinite(p.hp)).toBe(true); expect(w.zones.some((z) => z.by === p.id)).toBe(false);
  });
  it('pultelio atšokio mygtukas pasiekia serverį', () => {
    const h = mk(), c = go(h), r = live(c), p = r.w!.get(c.id)!; r.onInput(c, [1, B.hop, 1, 0, 0, 0, 0]); r.tick(); expect(p.hopCd).toBeGreaterThan(3);
  });
  it('raganosio taranas per medinę sieną: kliento prognozė sutampa su serveriu', () => {
    const h = mk(), c = go(h, { animal: 'rhino' }), r = live(c), w = r.w!, p = w.get(c.id)!, s = w.map.solids.find((q) => q.kind === 'break')!; for (const q of w.players) if (q !== p) { q.alive = false; }
    const thinX = s.x1 - s.x0 < s.z1 - s.z0, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2; p.x = thinX ? s.x0 - 4 : cx; p.z = thinX ? cz : s.z0 - 4; p.y = 0; p.vx = p.vz = 0; const yaw = thinX ? 0 : Math.PI / 2, me = structuredClone(p); unpackSelf(packSelf(p), me);
    const inp = (k: number): Input => ({ seq: k, b: k < 3 ? B.e : 0, mx: 1, mz: 0, yaw, pitch: 0 }); let max = 0, broke = false;
    const twin = Object.create(w.space); twin.barriers = false; // kliento pasaulis: siena dar stovi, nes žinia apie griūtį neatėjo
    for (let k = 1; k < 60; k++) { s.dead = false; stepBody(me, inp(k), { ...w.env, space: twin, freeze: false }); s.dead = broke; w.input(p, inp(k)); broke ||= s.dead; max = Math.max(max, Math.hypot(p.x - me.x, p.z - me.z)); if (p.dash <= 0 && broke) break; }
    expect(broke).toBe(true); expect(max).toBeLessThan(0.15);
  });
});
