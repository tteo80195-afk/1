// Keturi bendražygiai krūvoje įvairiais atstumais: vardų stačiakampiai neturi liestis. node e2e/vardai.mjs [aplankas]
import { launch, page } from './lib.mjs';
const dir = process.argv[2] ?? '', b = await launch(), p = await page(b, `${process.env.URL0 ?? 'http://localhost:5173/'}?testas=1&gyvunas=lion&zemelapis=coast&seed=2&botai=9&pasirengimas=60`); await p.waitForFunction(() => window.__nasrai?.busena() && __game?.my); await p.waitForTimeout(800); if (await p.$('.shop.on')) await p.keyboard.press('KeyB'); await p.waitForTimeout(400);
let worst = 0; const dyd = [];
for (const D of [4, 9, 16]) {
  const r = await p.evaluate(async (D) => {
    const g = __nasrai.zaidimas(), w = __nasrai.pasaulis(), me = w.get(g.me), L = w.players.filter((q) => q.team === me.team && q.id !== g.me); if (!window.H0) { window.H0 = { x: me.x, z: me.z, yaw: Math.atan2(g.map.sz / 2 - me.z, g.map.sx / 2 - me.x) }; }
    const { x, z, yaw } = H0, c = Math.cos(yaw), s = Math.sin(yaw), put = () => { __nasrai.perkelk(g.me, x, z); g.ctl.yaw = yaw; g.ctl.pitch = 0; L.forEach((q, i) => __nasrai.perkelk(q.id, x + c * (D + i * 0.9) - s * (i % 2 ? 0.5 : -0.5), z + s * (D + i * 0.9) + c * (i % 2 ? 0.5 : -0.5))); };
    const T = performance.now(); while (performance.now() - T < 1500) { put(); await new Promise((r) => setTimeout(r, 30)); }
    const R = [...document.querySelectorAll('.np.us')].filter((e) => e.style.display !== 'none').map((e) => e.getBoundingClientRect()); let o = 0; for (let i = 0; i < R.length; i++) for (let j = 0; j < i; j++) { const a = R[i], q = R[j], X = Math.min(a.right, q.right) - Math.max(a.left, q.left), Y = Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top); if (X > 1 && Y > 1) o = Math.max(o, Math.min(X, Y)); } return { n: R.length, o, h: Math.max(...R.map((q) => q.height)) };
  }, D); worst = Math.max(worst, r.o); dyd.push(+r.h.toFixed(1)); console.log(`${D} m: matomi ${r.n}, persidengia ${r.o.toFixed(1)} px, aukštis ${r.h.toFixed(1)} px`); if (dir) await p.screenshot({ path: `${dir}/vardai-${D}.png` });
}
const ok = { nesiliecia: worst <= 1, mazeja: dyd[0] > dyd[2] }; console.log(JSON.stringify(ok), 'klaidos', p.errors.length, p.errors[0] ?? ''); await b.close(); if (Object.values(ok).includes(false) || p.errors.length) process.exit(1);
