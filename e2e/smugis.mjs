// Smūgio pojūtis kadras po kadro (16 ms) su dirbtiniu laikrodžiu: blyksnis, ženklas, sustabdymas ir kameros kreivė.
// node e2e/smugis.mjs [gyvūnas] [aplankas]
import { writeFileSync } from 'node:fs';
import { launch, page } from './lib.mjs';
const [a = 'lion', dir = ''] = process.argv.slice(2); const URL0 = process.env.URL0 ?? 'http://localhost:5173/';
const b = await launch(), p = await page(b, 'about:blank'); await p.clock.install(); await p.goto(`${URL0}?testas=1&gyvunas=${a}&rezimas=range&seed=1`);
for (let i = 0; i < 200 && !(await p.evaluate(() => !!window.__nasrai?.busena())); i++) { await p.clock.runFor(50); await p.waitForTimeout(20); }
await p.clock.runFor(400); await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now() + 500)));
await p.evaluate(() => { const w = __nasrai.pasaulis(), g = __nasrai.zaidimas(), q = w.players.filter((q) => q.id !== g.me && q.team !== w.get(g.me).team).sort((x, y) => x.x - y.x)[0]; window.T = q.id; const R = { lion: 2, bear: 2.2 }[w.get(g.me).animal] ?? 5; __nasrai.perkelk(g.me, q.x - R, q.z); g.pred.x = q.x - R; g.pred.z = q.z; window.A = () => { const m = w.get(g.me), t = w.get(T).sph, c = g.cam.position, e = Math.hypot(t[0] - c.x, t[2] - c.z); __nasrai.ivestis({ posukis: Math.atan2(t[2] - c.z, t[0] - c.x), pakreipimas: Math.atan2(t[1] - c.y, e) }); }; });
for (let i = 0; i < 4; i++) { await p.clock.runFor(200); await p.evaluate(() => window.A()); }
await p.clock.runFor(700);
const rows = [], film = []; let t = 0, hit = -1;
for (let k = 0; k < 44; k++) {
  if (k === 8) await p.evaluate(() => __nasrai.ivestis({ puolimas: true })); if (k === 10) await p.evaluate(() => __nasrai.ivestis({ puolimas: false }));
  await p.clock.runFor(16); t += 16;
  const r = await p.evaluate(() => { const g = __nasrai.zaidimas(), q = g.ents.get(T), m = g.ents.get(g.me); return { atk: +m.atkT.toFixed(3), blyksnis: +q.am.mat.u.flash.value.toFixed(2), zenklas: document.querySelector('.hitm')?.classList.contains('on') ?? false, stabdo: +q.lag.toFixed(3), kamera: +g.joltDeg.toFixed(2), skaicius: g.nums.length }; });
  if (hit < 0 && r.skaicius) hit = t; rows.push({ t, ...r }); if (dir) film.push(await p.screenshot({ type: 'jpeg', quality: 85, clip: { x: 360, y: 150, width: 720, height: 600 } }));
}
// 10 kadrų prieš smūgį ir 10 nuo jo
if (dir && hit > 0) { const h = hit / 16 - 1; for (let i = -10; i < 10; i++) if (film[h + i]) writeFileSync(`${dir}/smugis-${a}-${i < 0 ? 'pries' : 'po'}-${String(i < 0 ? i + 11 : i + 1).padStart(2, '0')}.jpg`, film[h + i]); }
console.table(rows.filter((r) => r.t >= hit - 48 && r.t <= hit + 320).map((r) => ({ ...r, t: r.t - hit })));
const H = rows.filter((r) => r.t >= hit), peak = H.reduce((q, r) => (r.kamera > q.kamera ? r : q)), ok = { blyksnis: H.slice(0, 3).some((r) => r.blyksnis > 0.5), zenklas: H.slice(0, 3).some((r) => r.zenklas), blyksnioGalas: H.filter((r) => r.t - hit > 110).every((r) => r.blyksnis === 0), pikas: peak.t - hit <= 56, gesimas: H.filter((r) => r.t - hit > 310).every((r) => r.kamera < 0.05) };
console.log(a, JSON.stringify(ok), 'klaidos', p.errors.length, p.errors[0] ?? ''); await b.close(); if (hit < 0 || Object.values(ok).includes(false) || p.errors.length) process.exit(1);
