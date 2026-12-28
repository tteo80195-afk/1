import { expect, it } from 'vitest';
import { Hub } from '../shared/hub.ts';
import { PROTO } from '../shared/protocol.ts';
it('serveris prisistatydamas pasako protokolo versiją', () => {
  let n = 0; const got: Record<string, unknown>[] = [], hub = new Hub(() => 'a' + n++), conn = { up: () => true, send: (m: unknown) => void got.push(m as Record<string, unknown>) };
  hub.hello(conn, { name: 'Ona' }); expect(PROTO.length).toBeGreaterThan(3); expect(got[0]).toMatchObject({ t: 'hi', v: PROTO });
});
