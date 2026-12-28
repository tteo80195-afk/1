import { ANIMAL_IDS, type AnimalId } from '../../shared/animals.ts';
import { RULES } from '../../shared/world.ts';
import type { Game, GameEvent } from './game.ts';
import { t } from './i18n.ts';

/** Pažanga saugoma tik šioje naršyklėje: jokių paskyrų, pirkinių ir dienos terminų. Atrakinama tik išvaizda. */
interface Data { v: 1; n: number; k: number; dmg: number; egg: number; xp: Record<string, number>; ch: { id: string; n: number; s?: string[] }[]; next: number }
const KEY = 'laukinis-lizdas-pazanga', num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
export const CH: { id: string; goal: number; text: () => string }[] = [
  { id: 'k10', goal: 10, text: () => t('Partrenk 10 priešų', 'Knock out 10 enemies') },
  { id: 'egg2', goal: 2, text: () => t('Padėk kiaušinį į Lizdą 2 kartus', 'Place the egg in a Nest twice') },
  { id: 'ab4', goal: 4, text: () => t('Partrenk 4 priešus gebėjimais', 'Knock out 4 enemies with abilities') },
  { id: 'pit3', goal: 3, text: () => t('Nustumk 3 priešus į bedugnę', 'Push 3 enemies into the pit') },
  { id: 'kinds3', goal: 3, text: () => t('Sužaisk 3 skirtingais gyvūnais', 'Play 3 different beasts') },
  { id: 'loot1', goal: 1, text: () => t('Išplėšk priešų kiaušinį', 'Loot the enemy egg') },
  { id: 'win2', goal: 2, text: () => t('Laimėk 2 rungtynes', 'Win 2 matches') },
  { id: 'row3', goal: 1, text: () => t('Partrenk 3 priešus per raundą', 'Knock out 3 enemies in one round') },
  { id: 'head4', goal: 4, text: () => t('Pataikyk 4 lemiamus į galvą', 'Land 4 finishing head hits') },
  { id: 'dmg3', goal: 3000, text: () => t('Padaryk 3000 žalos', 'Deal 3000 damage') },
];
const fresh = (): Data => ({ v: 1, n: 0, k: 0, dmg: 0, egg: 0, xp: {}, ch: [0, 1, 2].map((i) => ({ id: CH[i].id, n: 0 })), next: 3 });
export const data: Data = (() => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Data | null; if (!s || s.v !== 1) return fresh(); const d = fresh();
    d.n = num(s.n); d.k = num(s.k); d.dmg = num(s.dmg); d.egg = num(s.egg); d.next = num(s.next); for (const a of ANIMAL_IDS) if (num(s.xp?.[a])) d.xp[a] = num(s.xp[a]);
    if (Array.isArray(s.ch)) { const L = s.ch.filter((c) => CH.some((q) => q.id === c?.id)).slice(0, 3); if (L.length === 3) d.ch = L.map((c) => ({ id: c.id, n: num(c.n), s: Array.isArray(c.s) ? c.s.filter((x) => typeof x === 'string').slice(0, 10) : undefined })); } return d;
  } catch { return fresh(); }
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* atmintis uždrausta – žaidžiama be įrašymo */ } };

export const LEVELS = 10, need = (l: number) => Math.round((l - 1) * 90 + (l - 1) * (l - 1) * 14);
export const levelOf = (xp: number) => { let l = 1; while (l < LEVELS && xp >= need(l + 1)) l++; return l; };
export const mastery = (a: AnimalId) => { const xp = data.xp[a] ?? 0, l = levelOf(xp); return { l, xp, part: l >= LEVELS ? 1 : (xp - need(l)) / (need(l + 1) - need(l)) }; };
/** Kelintas apvadas (varinis, sidabrinis, auksinis) kuriame lygyje atsirakina. */
export const TRIM_AT = [1, 3, 6, 10];
export const trims = (a: AnimalId) => TRIM_AT.filter((l) => mastery(a).l >= l).length;

export interface Result { win: boolean; me: { k: number; dmg: number; egg: number }; avg: { k: number; dmg: number; egg: number } | null; animal: AnimalId; from: { l: number; part: number }; to: { l: number; part: number }; gain: number; ch: { text: string; n: number; goal: number; done: boolean; was: number }[]; moment: { id: number; text: string } | null }
/** Seka rungtynes pagal įvykius ir pabaigoje suskaičiuoja, kas pasikeitė. */
export class Tracker {
  private c: Record<string, number> = {}; private row = new Map<number, number>(); private best: { id: number; n: number; r: number } | null = null; private save: { id: number; left: number; r: number } | null = null; private egg = 0; private round = 1;
  constructor(private g: Game) {}
  private add(k: string, n = 1) { this.c[k] = (this.c[k] ?? 0) + n; }
  event(e: GameEvent) {
    const g = this.g, id = e.id as number, by = e.by as number;
    if (e.k === 'round') { this.row.clear(); this.round = e.n as number; }
    if (e.k === 'kill' && by !== -1 && by !== id) {
      const n = (this.row.get(by) ?? 0) + 1; this.row.set(by, n); if (!this.best || n > this.best.n) this.best = { id: by, n, r: this.round };
      if (by === g.me) { this.add('k10'); if (e.how === 'pit') this.add('pit3'); else if (e.how !== 'atk' && e.how !== 'poison') this.add('ab4'); if (e.head) this.add('head4'); if (n === 3) this.add('row3'); }
    }
    if (e.k === 'egg' && e.s === 'loot') { const H = g.hud, left = RULES.warm - H.egg.warm[1 - (e.team as number)]; if (left < 8 && (!this.save || left < this.save.left)) this.save = { id, left, r: this.round }; if (id === g.me) { this.add('loot1'); this.egg++; } }
    if (e.k === 'egg' && e.s === 'placed' && id === g.me) { this.add('egg2'); this.egg++; }
  }
  finish(win: boolean): Result | null {
    const me = this.g.my; if (!me || this.g.mode === 'range' || this.g.map.id === 'pamoka') return null; const a = me.info.animal, r = { k: me.k, dmg: me.dmg, egg: this.egg }, avg = data.n ? { k: data.k / data.n, dmg: data.dmg / data.n, egg: data.egg / data.n } : null, from = mastery(a);
    if (win) this.add('win2'); this.add('dmg3', me.dmg); let gain = Math.round(30 + r.k * 9 + r.egg * 15 + r.dmg / 30 + (win ? 30 : 0));
    const ch = data.ch.map((c) => { const q = CH.find((x) => x.id === c.id)!, was = c.n; if (c.id === 'kinds3') { c.s = [...new Set([...(c.s ?? []), a])]; c.n = c.s.length; } else c.n += this.c[c.id] ?? 0; const done = c.n >= q.goal; if (done) gain += 50; return { text: q.text(), n: Math.min(c.n, q.goal), goal: q.goal, done, was: Math.min(was, q.goal) }; });
    data.ch = data.ch.map((c) => { if (c.n < CH.find((x) => x.id === c.id)!.goal) return c; let k = data.next; while (data.ch.some((x) => x.id === CH[k % CH.length].id)) k++; data.next = (k + 1) % CH.length; return { id: CH[k % CH.length].id, n: 0 }; });
    data.n++; data.k += r.k; data.dmg += r.dmg; data.egg += r.egg; data.xp[a] = (data.xp[a] ?? 0) + gain; save();
    const S = this.save, B = this.best, moment = S && (S.left < 5 || !B || B.n < 3) ? { id: S.id, text: t(`išplėšė kiaušinį likus ${Math.max(1, Math.ceil(S.left))} s (${S.r} raundas)`, `looted the egg with ${Math.max(1, Math.ceil(S.left))} s left (round ${S.r})`) } : B && B.n > 1 ? { id: B.id, text: t(`${B.r} raunde partrenkė ${B.n} iš eilės`, `knocked out ${B.n} in a row in round ${B.r}`) } : null;
    return { win, me: r, avg, animal: a, from, to: mastery(a), gain, ch, moment };
  }
}
