// Žemėlapio nuotraukos iš viršaus ir žaidėjo akių 6 vietose: node e2e/zemelapiai.mjs <aplankas> <coast|ice|jungle>
import { launch, page } from './lib.mjs';
const [dir, m = 'coast'] = process.argv.slice(2), b = await launch(), p = await page(b, `${process.env.URL0 ?? 'http://localhost:5173/'}?testas=1&gyvunas=lion&zemelapis=${m}&seed=1&botai=9&pasirengimas=60`);
await p.waitForFunction(() => window.__nasrai?.busena()); await p.addStyleTag({ content: '.hud{display:none!important}' });
const pts = await p.evaluate(() => { const w = __nasrai.pasaulis(), M = w.map, c = [M.sx / 2, M.sz / 2], s = M.sites[0], at = (x, z, tx, tz, y = 1.9) => [x, y, z, Math.atan2(tz - z, tx - x), -0.06]; const mid = (r) => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2], q = 'x0' in s ? mid(s) : [s.x, s.z], sp = M.spawns[0], e = mid(sp);
  return [['virsus', [c[0], 66, c[1], 0, -1.5707]], ['bazė', at(e[0], e[1], ...c)], ['centras', at(c[0] - 11, c[1] + 2, ...c)], ['lizdas', at(q[0] - 7, q[1] + 6, ...q)], ['takas', at(c[0] - 26, c[1] - 17, c[0], c[1] - 12)], ['šonas', at(c[0] + 14, c[1] + 24, c[0] - 10, c[1] + 26)], ['kampas', [c[0] - 34, 15, c[1] - 24, 0.6, -0.42]]]; });
let i = 0; for (const [n, v] of pts) { await p.evaluate((v) => __nasrai.kamera(v), v); await p.waitForTimeout(900); await p.screenshot({ path: `${dir}/zem-${m}-${i++}.png` }); void n; }
console.log(m, 'klaidos', p.errors.length, p.errors[0] ?? ''); await b.close();
