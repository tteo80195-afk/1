// Poligonas: visų dešimties gyvūnų visi gebėjimai suveikia du kartus iš eilės be laukimo, o skaitiklis skaičiuoja. node e2e/poligonas.mjs [aplankas]
import { launch, page } from './lib.mjs';
const dir = process.argv[2] ?? '', only = process.argv[3]?.split(','), URL0 = process.env.URL0 ?? 'http://localhost:5173/', b = await launch(), bad = [], A = ['lion', 'cobra', 'anaconda', 'bear', 'eagle', 'porcupine', 'rhino', 'chameleon', 'frog', 'mole'].filter((a) => !only || only.includes(a));
const one = async (a) => {
  const p = await page(b, `${URL0}?testas=1&gyvunas=${a}&rezimas=range&seed=1`, { w: 960, h: 600 }); await p.waitForFunction(() => window.__nasrai?.busena() && __game?.my); await p.waitForTimeout(400);
  const r = await p.evaluate(async () => {
    const g = __nasrai.zaidimas(), w = __nasrai.pasaulis(), me = w.get(g.me), out = {}, sleep = (n) => new Promise((r) => setTimeout(r, n)), ev = []; const o = g.event.bind(g); g.event = (e) => { if (e.k === 'cast' && e.id === g.me) ev.push(e.s); o(e); };
    const foe = w.players.filter((q) => q.team !== me.team).sort((x, y) => Math.hypot(x.x - me.x, x.z - me.z) - Math.hypot(y.x - me.x, y.z - me.z))[0];
    for (const [s, k] of ['KeyQ', 'KeyE', 'KeyC', 'KeyX'].entries()) { let n = 0; for (let t = 0; t < 2; t++) { for (let i = 0; i < 900 && (i < 60 || me.lock > 0 || me.dash > 0 || me.burrow > 0 || me.wind > 0 || me.roll > 0 || me.ultT > 0); i++) g.net.room.tick(); await sleep(150); __nasrai.perkelk(g.me, foe.x - 3, foe.z); await sleep(120); g.ctl.yaw = Math.atan2(foe.z - g.pred.z, foe.x - g.pred.x); ev.length = 0; g.ctl.enabled = true; dispatchEvent(new KeyboardEvent('keydown', { code: k })); await sleep(130); dispatchEvent(new KeyboardEvent('keyup', { code: k })); await sleep(500); n += ev.includes(s) ? 1 : 0; } out[k] = n; }
    return { out, zala: Math.round(g.meter.sum), smugiai: g.meter.n, cd: [...g.pred.cd], irasas: document.querySelector('.meter')?.textContent };
  });
  if (dir && a === 'bear') await p.screenshot({ path: `${dir}/poligonas.png` }); const ok = Object.values(r.out).every((n) => n === 2) && !p.errors.length; if (!ok) bad.push(a); console.log(a.padEnd(10), ok ? 'gerai' : 'BLOGAI', JSON.stringify(r).slice(0, 260), p.errors[0] ?? ''); await p.close();
};
for (let i = 0; i < A.length; i += 3) await Promise.all(A.slice(i, i + 3).map(one)); await b.close(); if (bad.length) { console.log('blogai:', bad.join()); process.exit(1); }
