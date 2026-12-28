// Pilnos rungtynės iki 7 du kartus su paspartintu laikrodžiu: klaidos, atmintis, geometrijos, tekstūros, DOM mazgai.
// node e2e/pilnos.mjs [gyvūnas] [aplankas]
import { launch, page } from './lib.mjs';
const [a = 'bear', dir = ''] = process.argv.slice(2), b = await launch(), p = await page(b, (process.env.URL0 ?? 'http://localhost:5173/') + `?testas=1&gyvunas=${a}&zemelapis=coast&seed=5&botai=9&lygis=1`), cdp = await p.context().newCDPSession(p);
await p.waitForFunction(() => window.__nasrai?.busena() && __game?.my); const T0 = Date.now(), rows = [];
const measure = async (label) => { await cdp.send('HeapProfiler.collectGarbage'); const { usedSize } = await cdp.send('Runtime.getHeapUsage'); rows.push({ label, MB: +(usedSize / 1048576).toFixed(1), ...(await p.evaluate(() => ({ geometrijos: __perf.geo, teksturos: __perf.tex, scena: (() => { let n = 0; __game.scene.traverse(() => n++); return n; })(), DOM: document.querySelectorAll('*').length }))) }); };
for (let m = 1; m <= 2; m++) {
  let round = 0;
  for (;;) {
    const s = await p.evaluate(() => { const r = __nasrai.zaidimas().net.room, c = r.clients[0]; if (!c.lost) r.bots.addBot(r.w.get(c.id), { react: 0.32, err: 0.04, turn: 8, smart: 0.8, dodge: 0.35 }); c.lost = Date.now(); /* žaidėją valdo botas, kad skaičiai būtų tikri */ for (let i = 0; i < 90 && r.w && r.w.phase !== 'end'; i++) r.tick(); const w = r.w; return { f: w?.phase, r: w?.round, s: w?.score }; });
    if (s.r !== round && s.f !== 'end') { round = s.r; await p.waitForTimeout(250); await measure(`${m} r. ${round} (${s.s.join(':')})`); } if (s.f === 'end') break; await p.waitForTimeout(30); if (Date.now() - T0 > 280000) { console.log('per ilgai'); process.exit(1); }
  }
  await p.waitForFunction(() => !!document.querySelector('.endscr.on [data-act=again]'), null, { timeout: 20000 }); await p.waitForTimeout(700); if (dir) await p.screenshot({ path: `${dir}/pabaiga-${m}.png` });
  if (m === 1) { const t = Date.now(); await p.evaluate(() => document.querySelector('.endscr [data-act=again]').click()); await p.waitForFunction(() => __nasrai.busena()?.faze === 'pasirengimas' && __game?.my); console.log('„Dar kartą“ → kitos rungtynės per', Date.now() - t, 'ms'); }
}
console.table(rows); const vid = (L) => L.slice(1).map((r) => r.geometrijos).sort((a, b) => a - b)[Math.floor((L.length - 1) / 2)]; const f = rows.filter((r) => r.label[0] === '1'), g = rows.filter((r) => r.label[0] === '2'), d = (x, y) => Math.abs(x / y - 1), ok = { geometrijos: d(vid(f), f[1].geometrijos) <= 0.05, atmintis: g.at(-1).MB <= f.at(-1).MB * 1.1 /* antrų rungtynių pabaiga prieš pirmų */, antrosGeometrijos: d(vid(g), vid(f)) /* medianos: vienas matavimas gali pataikyti į veikiantį gebėjimą */ <= 0.05, klaidos: p.errors.length === 0 };
console.log(JSON.stringify(ok), p.errors.slice(0, 3).join('\n'), ((Date.now() - T0) / 1000).toFixed(0), 's'); await b.close(); if (Object.values(ok).includes(false)) process.exit(1);
