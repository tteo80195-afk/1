import { expect, it } from 'vitest';
import { ANIMAL_IDS, ANIMALS, HOP, HOP_CD, type AnimalId } from '../shared/animals.ts';
import { TICK } from '../shared/math.ts';
import { B, noInput } from '../shared/movement.ts';
import { Controls } from '../client/src/input.ts';
import { aim, duel } from './pagalba.ts';

const mk = (a: AnimalId, b: AnimalId, d = 8) => { const { w, p, q } = duel(a, d, b); for (let i = 0; i < 20; i++) { w.input(p, noInput(0)); w.input(q, noInput(Math.PI)); w.step(); } return { w, p, q }; };
/** Tikras klaviatūros kelias: tie patys įvykiai, kuriuos siunčia naršyklė. */
const keyboard = () => {
  const L: Record<string, ((e: unknown) => void)[]> = {}, on = (k: string, f: (e: unknown) => void) => void (L[k] ??= []).push(f); Object.assign(globalThis, { addEventListener: on, document: { addEventListener: on } });
  const c = new Controls({} as HTMLElement); c.enabled = true; return { c, key: (type: 'keydown' | 'keyup', code: string) => { for (const f of L[type]) f({ code, repeat: false, target: null, preventDefault() {} }); } };
};
const LIGHT = ANIMAL_IDS.filter((a) => HOP[a].d);

it('atšokio atstumas, atsistatymas ir draudimas pulti', () => {
  for (const a of LIGHT) {
    const { w, p } = mk(a, 'mole'), x = p.x; const go = (n: number, b = 0) => { for (let i = 0; i < n; i++) { w.input(p, { ...noInput(0), b }); w.step(); } };
    go(1, B.hop); expect(p.atkCd, a).toBeGreaterThan(HOP[a].t + 0.2); go(Math.ceil(HOP[a].t * TICK) + 12); const d = x - p.x; expect(d, `${a} ${d.toFixed(2)}`).toBeGreaterThan(HOP[a].d * 0.93); expect(d, `${a} ${d.toFixed(2)}`).toBeLessThan(HOP[a].d * 1.15);
    const y = p.x; go(1, B.hop); go(30); expect(Math.abs(p.x - y), a).toBeLessThan(0.3); expect(p.hopCd).toBeGreaterThan(HOP_CD - 1.2);
  }
});
it('atšoka paspaudus, ne atleidus; laikomas klavišas nekartoja; tylus ėjimas atskiras; su kiaušiniu atšokio nėra', () => {
  const { w, p } = mk('lion', 'mole'), go = (n: number, b = 0, mx = 0) => { for (let i = 0; i < n; i++) { w.input(p, { ...noInput(0), b, mx }); w.step(); } }; let x = p.x;
  go(1, B.hop); expect(x - p.x).toBeGreaterThan(0.1); go(20, B.hop); expect(x - p.x).toBeGreaterThan(2.3); expect(x - p.x).toBeLessThan(3); p.hopCd = 0; x = p.x; go(10, B.hop); expect(Math.abs(p.x - x)).toBeLessThan(0.1); go(70, B.walk, 1); expect(p.hopCd).toBe(0); expect(p.x).toBeGreaterThan(x + 0.5);
  go(20); x = p.x; w.egg = { ...w.egg, st: 'carried', by: 1, team: 0 }; p.carry = true; go(1, B.hop); go(10); expect(Math.abs(p.x - x)).toBeLessThan(0.2);
});
it('iš 2,2 ir 2,7 m per 0,25 s sureagavęs atšokis išgelbsti nuo meškos ir raganosio, per 0,35 s – nebe', () => {
  const T: string[] = [];
  for (const foe of ['bear', 'rhino'] as const) for (const a of LIGHT) for (const D of [2.2, 2.7]) for (const late of [0.25, 0.35]) {
    const { w, p, q } = mk(foe, a, D), A = aim(w, p, q), hp = q.hp, K = keyboard(), at = Math.round(late * TICK); let k = 0; for (; k < 60; k++) { if (k === at) K.key('keydown', 'ShiftLeft'); if (k === at + 6) K.key('keyup', 'ShiftLeft'); w.input(p, { ...noInput(A.yaw, A.pitch), b: k < 2 ? B.atk : 0 }); w.input(q, { ...noInput(Math.PI), b: K.c.sample().b }); w.step(); }
    const safe = q.hp >= hp; if (safe !== (late < 0.3)) T.push(`${foe} prieš ${a} ${D} m ${late}: ${safe ? 'išvengė' : 'gavo'}`);
  }
  expect(T).toEqual([]);
});
it('meška ir raganosis įsitvirtina: 35 % mažiau žalos ir nepastumiami', () => {
  for (const a of ['bear', 'rhino'] as const) { const { w, p, q } = mk('mole', a); const n0 = q.hp; w.damage(q, 20, 'cold', p); const full = n0 - q.hp; q.hp = q.maxHp; w.input(q, { ...noInput(Math.PI), b: B.hop }); w.step(); const n1 = q.hp; w.damage(q, 20, 'cold', p); expect((n1 - q.hp) / full).toBeCloseTo(0.65); w.knock(q, 1, 0, 10); expect(Math.abs(q.vx)).toBeLessThan(0.5); expect(ANIMALS[a].hp).toBeGreaterThan(0); }
});
it('V įjungia ir išjungia tylų ėjimą, Shift jo neliečia', () => { const K = keyboard(), b = () => K.c.sample().b; K.key('keydown', 'KeyV'); K.key('keyup', 'KeyV'); expect(b() & B.walk).toBeTruthy(); expect(b() & B.walk).toBeTruthy(); K.key('keydown', 'ShiftLeft'); expect(b() & B.hop).toBeTruthy(); K.key('keyup', 'ShiftLeft'); expect(b() & B.hop).toBeFalsy(); K.key('keydown', 'KeyV'); expect(b() & B.walk).toBeFalsy(); });
