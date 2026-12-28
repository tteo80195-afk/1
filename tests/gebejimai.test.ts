import { describe, expect, it } from 'vitest';
import { ANIMAL_IDS, ANIMALS, type AnimalId } from '../shared/animals.ts';
import { B, noInput } from '../shared/movement.ts';
import { falloff } from '../shared/world.ts';
import { aim, duel, KEY, put, slotOf, use, type Seen } from './pagalba.ts';

/** gyvūnas, gebėjimas, kur turi pataikyti, kur – nebe, ar siena stabdo, koks poveikis */
const T: [AnimalId, string, number, number, boolean, keyof Seen][] = [
  ['lion', 'roar', 8, 16, true, 'slow'], ['lion', 'pounce', 6, 16, true, 'dmg'],
  ['cobra', 'pool', 10, 34, true, 'dmg'], ['cobra', 'lunge', 4, 12, true, 'dmg'], ['cobra', 'hood', 10, 20, true, 'blind'], ['cobra', 'rain', 14, 35, true, 'dmg'],
  ['anaconda', 'sweep', 3, 8, true, 'dmg'], ['anaconda', 'coil', 5, 14, true, 'root'], ['anaconda', 'knot', 6, 13, true, 'dmg'],
  ['bear', 'smash', 5, 14, true, 'dmg'], ['bear', 'breath', 6, 13, true, 'dmg'], ['bear', 'blizzard', 5, 14, false, 'slow'],
  ['eagle', 'gust', 7, 15, true, 'moved'], ['eagle', 'dive', 6, 20, true, 'dmg'], ['eagle', 'keen', 20, 34, false, 'reveal'],
  ['porcupine', 'snipe', 20, 30, true, 'dmg'], ['porcupine', 'needles', 5, 14, true, 'dmg'],
  ['rhino', 'stomp', 3.5, 9, false, 'dmg'], ['rhino', 'charge', 8, 32, true, 'dmg'], ['rhino', 'stampede', 15, 38, false, 'dmg'],
  ['chameleon', 'burst', 12, 36, true, 'blind'], ['chameleon', 'hook', 12, 20, true, 'dmg'], ['chameleon', 'rainbow', 15, 30, true, 'blind'],
  ['frog', 'mud', 10, 34, true, 'slow'], ['mole', 'quake', 15, 26, false, 'dmg'],
];
describe('gebėjimai', () => {
  for (const [a, id, near, far, stops, k] of T) it(`${a}: ${id}`, () => {
    const run = (d: number, wall = false) => { const { w, p, q } = duel(a, d, 'bear', wall); if (id === 'rain') { q.y = -1.2; if (d > 34) put(p, 6, 23); } return use(w, p, q, KEY[slotOf(a, id)], 3.2)[k]; }; // lietus taikomas į žemę prie kojų
    const min = k === 'moved' ? 1 : 0;
    expect(Number(run(near)), 'pataiko').toBeGreaterThan(min); expect(Number(run(far)), 'už nuotolio nepataiko').toBeLessThanOrEqual(min);
    if (stops) expect(Number(run(near, true)), 'siena sustabdo').toBeLessThanOrEqual(min);
  });
  it('spąstai ir kurmiarausis suveikia ant jų užlipus', () => { for (const [a, id] of [['porcupine', 'trap'], ['mole', 'mound']] as const) { const { w, p, q } = duel(a, 20); use(w, p, q, KEY[slotOf(a, id)], 1.2); q.x = p.x; q.z = p.z; p.x -= 6; expect(use(w, p, q, 0, 0.5).dmg, id).toBeGreaterThan(20); } });
  it('rausimasis: po žeme nepažeidžiamas, pralenda po siena, išnirdamas trenkia', () => { const { w, p, q } = duel('mole', 18, 'bear', true); const s = use(w, p, q, B.e, 3, { mx: 1 }); expect(p.x).toBeGreaterThan(31); expect(s.dmg).toBeGreaterThan(20); });
  it('kamuolys bado paliestus', () => { const { w, p, q } = duel('porcupine', 6); expect(use(w, p, q, B.e, 2, { mx: 1 }).dmg).toBeGreaterThan(10); });
  it('gynyba, gydymas ir slėpimasis', () => {
    { const { w, p, q } = duel('lion', 20); use(w, p, q, B.c, 0.2); expect(p.redT).toBeGreaterThan(1); }
    { const { w, p, q } = duel('lion', 20); use(w, p, q, B.x, 0.2); expect(p.ultT).toBeGreaterThan(5); expect(p.ult).toBeLessThan(5); }
    { const { w, p, q } = duel('anaconda', 20); p.hp = 100; p.slowT = 9; use(w, p, q, B.c, 0.2); expect(p.hp).toBeCloseTo(145, 0); expect(p.slowT).toBe(0); expect(w.zones.some((z) => z.kind === 'decoy')).toBe(true); }
    { const { w, p, q, m } = duel('rhino', 20); use(w, p, q, B.c, 0.2); expect(p.tmpArmor).toBeGreaterThan(20); expect(m.tmpArmor).toBeGreaterThan(20); }
    { const { w, p, q } = duel('chameleon', 20); use(w, p, q, KEY[slotOf('chameleon', 'veil')], 0.3); expect(p.invisT).toBeGreaterThan(3); expect(w.sees(q, p)).toBe(false); }
    { const { w, p, q, m } = duel('frog', 20); m.hp = 50; use(w, p, q, KEY[slotOf('frog', 'pond')], 3); expect(m.hp).toBeGreaterThan(80); }
    { const { w, p, q, m } = duel('frog', 20); m.hp = 50; use(w, p, q, B.x, 0.3); expect(m.hp).toBeGreaterThan(120); }
    { const { w, p, q } = duel('bear', 12); use(w, p, q, B.q, 1); expect(w.space.dyn.length).toBe(1); expect(w.canSee(p, q)).toBe(false); }
    { const { w, p, q } = duel('frog', 14); use(w, p, q, KEY[slotOf('frog', 'fog')], 2); expect(w.zones.some((z) => z.kind === 'fog')).toBe(true); }
    { const { w, p, q } = duel('mole', 15); const s = use(w, p, q, KEY[slotOf('mole', 'sense')], 1, {}); void s; expect(w.zones.some((z) => z.kind === 'sense')).toBe(true); }
    { const { w, p, q } = duel('eagle', 15); use(w, p, q, B.x, 2, { b: B.x | B.jump }); expect(p.y).toBeGreaterThan(2); }
  });
  it('raganosis, rėžęsis į mūrą, pats apsvaigsta', () => { const { w, p, q } = duel('rhino', 16, 'bear', true); let st = 0; use(w, p, q, B.e, 1.4); st = p.stunT; expect(st).toBeGreaterThan(0.2); expect(w.ev.length + st).toBeGreaterThan(0); });
  it('pagrindinė ataka: pataiko artimai, nepataiko per toli ir pro sieną', () => { for (const a of ANIMAL_IDS) { const R = ANIMALS[a].atk.range, near = Math.min(R * 0.6, 8) + 0.6; const go = (d: number, wall = false) => { const { w, p, q } = duel(a, d, 'bear', wall); return use(w, p, q, B.atk, 1.2).dmg; }; expect(go(near), a + ' pataiko').toBeGreaterThan(5); expect(go(R + 6), a + ' per toli').toBe(0); expect(go(near + 2, true), a + ' pro sieną').toBe(0); } });
  it('atsistatymas neleidžia naudoti iš karto', () => { const { w, p, q } = duel('lion', 8); use(w, p, q, B.q, 0.6); const cd = p.cd[0]; expect(cd).toBeGreaterThan(12); use(w, p, q, B.q, 0.6); expect(p.cd[0]).toBeLessThan(cd); });
});

describe('nuotolis', () => {
  it('pagrindinis puolimas ties riba daro ne daugiau kaip 40 % žalos, iš arti – visą', () => {
    for (const a of ['cobra', 'eagle', 'porcupine', 'frog'] as const) { const k = ANIMALS[a].atk; expect(falloff(k, 3), a).toBe(1); expect(falloff(k, k.range), a).toBeLessThanOrEqual(0.4); }
  });
});

it('sunkūs smūgiai turi užmojį: iš zonos pasitraukęs per 200 ms žalos negauna, stovintis – gauna užmojo gale', () => {
  for (const [a, w] of [['lion', 0.12], ['anaconda', 0.12], ['rhino', 0.26], ['bear', 0.28]] as const) for (const away of [false, true]) {
    const s = duel(a, 2.2, 'frog'), A = aim(s.w, s.p, s.q), hp = s.q.hp; let at = -1, heave = -1;
    for (let t = 0; t < 40; t++) { if (away) s.q.x = 26.2 + Math.min(1.5, (t / 12) * 1.5); s.w.input(s.p, { ...noInput(A.yaw, A.pitch), b: t < 2 ? B.atk : 0 }); s.w.input(s.q, noInput(Math.PI)); s.w.step(); for (const e of s.w.ev) if (e.k === 'heave') heave = t; s.w.ev = []; if (at < 0 && s.q.hp < hp) at = t; }
    expect(heave, a).toBe(0); if (away && w >= 0.2) expect(s.q.hp, a).toBe(hp); if (!away) { expect(at / 60, a).toBeGreaterThanOrEqual(w - 0.02); expect(at / 60, a).toBeLessThan(w + 0.04); }
  }
});
