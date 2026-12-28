// Naujokas: mato tik ekraną. Suka pelę link rodyklių ar tikslo žymeklio, eina pirmyn ir laiko klavišą, kai to prašo užrašas. Nekovoja.
// node e2e/naujokas.mjs [žemėlapis] [gyvūnas] [sėkla]
import { launch, page } from './lib.mjs';
const [map = 'coast', a = 'lion', seed = '1'] = process.argv.slice(2), URL0 = process.env.URL0 ?? 'http://localhost:5173/', t0 = Date.now();
const b = await launch(), p = await page(b, `${URL0}?testas=1&gyvunas=${a}&zemelapis=${map}&seed=${seed}&botai=9&lygis=0&pasirengimas=2`, { w: 480, h: 300 }); await p.waitForFunction(() => window.__nasrai?.busena() && __game?.my);
await p.evaluate(() => {
  const V = __game.cam.position.clone(), M = __game.cam.matrixWorld.clone(), log = (window.N = { nesa: 0, padejo: 0, raundai: 0, stovi: 0, mirtys: 0, eile: [] }); let was = -1, still = 0, last = [0, 0], prev = 0, jump = 0, live = false;
  const see = (v) => { v.project(__game.cam); return v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 ? v.x : null; };
  setInterval(() => {
    const g = __game, H = document.querySelector('.hud'), r = __nasrai.busena(); if (!r) return; log.raundai = r.raundas; const st = g.hud.egg;
    if (st.st === 'carried' && st.by === g.me && was !== g.me) { log.nesa++; log.eile.push(`r${r.raundas} paėmė ${r.laikas | 0}`); } if (st.st === 'placed' && was === g.me) { log.padejo++; log.eile.push(`r${r.raundas} padėjo ${r.laikas | 0}`); } if (was === g.me && st.st !== 'carried' && st.st !== 'placed') { const s = g.map.sites.map((q) => Math.hypot(q.x - g.pred.x, q.z - g.pred.z) | 0); log.eile.push(`r${r.raundas} neteko ${r.laikas | 0}, gyvas ${!!(g.my.f & 1)}, iki Lizdo ${Math.min(...s)} m`); } if (!(g.my.f & 1) && live) log.mirtys++; live = !!(g.my.f & 1); was = st.st === 'carried' ? st.by : st.st === 'placed' ? -2 : -1;
    const alive = g.my.f & 1, now = performance.now(), dt = Math.min(0.2, (now - prev) / 1000); prev = now; if (!alive || r.faze !== 'kova') { __nasrai.ivestis({ priekin: 0, naudoti: false, posukis: null }); return; }
    // akys: antra–trečia rodyklė ant žemės, o jei jų nėra – žymeklis ekrane
    let x = null; const m = g.guide.mesh; if (m.visible) for (const k of [2, 1, 3, 0]) if (k < m.count) { m.getMatrixAt(k, M); V.setFromMatrixPosition(M); x = see(V); if (x !== null) break; }
    if (x === null) { const w = H.querySelector('.wm.main'); if (w && w.style.display !== 'none') { const q = w.getBoundingClientRect(); x = ((q.left + q.width / 2) / innerWidth) * 2 - 1; } }
    const near = /(\d+) m$/.exec(H.querySelector('.wm.main')?.textContent ?? ''), d = near ? +near[1] : 99, hold = /^(Laikyk|Stovėk)/.test(H.querySelector('.prompt')?.textContent ?? '') || H.querySelector('.use.on'), hf = Math.atan(Math.tan((g.cam.fov * Math.PI) / 360) * g.cam.aspect);
    const turn = x === null ? 1.6 * dt * 2 : Math.atan(x * Math.tan(hf)); const yaw = g.ctl.yaw + Math.max(-4 * dt, Math.min(4 * dt, turn));
    const P = g.pred; still = Math.hypot(P.x - last[0], P.z - last[1]) < 0.4 * dt * 3 && !hold && d > 3 ? still + dt : 0; last = [P.x, P.z]; log.stovi = Math.max(log.stovi, +still.toFixed(1)); if (still > 1) jump = 0.3; jump -= dt;
    __nasrai.ivestis({ posukis: yaw, pakreipimas: -0.12, priekin: hold || (d <= 2 && Math.abs(turn) > 0.5) ? 0 : 1, naudoti: !!hold, suolis: jump > 0 });
  }, 50);
});
for (;;) { await p.waitForTimeout(1000); const n = await p.evaluate(() => ({ ...N, r: __nasrai.busena()?.raundas })); if (n.r > 3 || n.padejo || Date.now() - t0 > 330000) { console.log(map, a, seed, JSON.stringify(n), 'klaidos', p.errors.length, p.errors[0] ?? '', ((Date.now() - t0) / 1000) | 0, 's'); await b.close(); process.exit(n.nesa && !p.errors.length ? 0 : 1); } }
