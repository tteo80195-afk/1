import { expect, it } from 'vitest';
import { Hub } from '../shared/hub.ts';
import { B } from '../shared/movement.ts';
import { STEPS } from '../shared/pamoka.ts';

/** Pamoka spaudžiant tik nurodytus mygtukus. */
const run = (mode: 'be-shift' | 'nieko') => {
  const h = new Hub(() => 'p', true), c = h.hello({ up: () => true, send: () => {} }, { name: 'A' }); h.handle(c, { t: 'play', go: true, map: 'pamoka' }); const r = c.room!, w = r.w!, L = r.lesson!; (r as unknown as { next: number }).next = 1e15; let k = 0; const seen: number[] = [];
  for (; k < 60 * 200 && L.name !== 'baigta'; k++) {
    const p = w.get(c.id)!, d = Math.hypot(L.at[0] - p.x, L.at[1] - p.z), yaw = Math.atan2(L.at[1] - p.z, L.at[0] - p.x); let b = 0, mx = 0; if (seen.at(-1) !== L.step) seen.push(L.step);
    if (mode === 'be-shift') { const n = L.name; mx = n === 'trauktis' ? (L.now === 1 ? -1 : d > 3.4 ? 1 : 0) : n === 'paimk' || n === 'nesk' ? (L.now ? 0 : 1) : n === 'saugok' ? 0 : 1; if ((n === 'paimk' || n === 'nesk') && L.now) b |= B.use; if (n === 'pulk' && L.now) b |= B.atk; if (n === 'sok' && p.x > 20.6) b |= B.jump; }
    r.onInput(c, [k + 1, b, mx, 0, yaw, 0, 0]); r.tick();
  }
  const out = { s: k / 60, name: L.name, seen, times: L.times }; r.close(); return out;
};
it('pamoka baigiama vien W, S, F, tarpu ir pele (be atšokio) greičiau nei per 90 s', () => { const o = run('be-shift'); expect(o.name).toBe('baigta'); expect(o.s, o.times.join(' ')).toBeLessThan(90); expect(Math.max(...o.times)).toBeLessThan(20.5); });
it('nieko nespaudžiant pamoka vis tiek neužstringa: joks žingsnis netrunka ilgiau kaip 20 s', () => { const o = run('nieko'); expect(o.name).toBe('baigta'); expect(o.seen).toEqual(STEPS.slice(0, -1).map((_, i) => i)); expect(Math.max(...o.times)).toBeLessThan(20.5); });
