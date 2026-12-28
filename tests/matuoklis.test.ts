import { expect, it } from 'vitest';
import { advise, sum } from '../client/src/matuoklis.ts';
it('matuoklis: vidurkis, blogiausias 1 % ir siūloma kokybė', () => {
  const L = [...Array(198).fill(10), 50, 50]; expect(sum(L)).toEqual({ fps: 96, low: 20 });
  expect(advise([{ fps: 60, low: 58 }, { fps: 60, low: 50 }, { fps: 59, low: 45 }])).toBe(2);
  expect(advise([{ fps: 60, low: 50 }, { fps: 58, low: 40 }, { fps: 41, low: 30 }])).toBe(1);
  expect(advise([{ fps: 30, low: 20 }, { fps: 20, low: 10 }, { fps: 10, low: 5 }])).toBe(0);
});
