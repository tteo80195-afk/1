// Pažanga po perkrovimo, sugadinta, išvalyta ir uždrausta saugykla. node e2e/saugykla.mjs [aplankas]
import { launch, page } from './lib.mjs';
const dir = process.argv[2] ?? '', URL0 = process.env.URL0 ?? 'http://localhost:5173/', b = await launch(), ok = {}, K = 'laukinis-lizdas-pazanga', err = [];
const cards = (p) => p.evaluate(() => { document.querySelector('[data-go=animals]').click(); return document.querySelector('main')?.textContent.replace(/\s+/g, ' ') ?? ''; });
{ // tikros rungtynės iki galo: pažanga įrašoma ir lieka po perkrovimo
  const p = await page(b, `${URL0}?testas=1&gyvunas=lion&zemelapis=coast&seed=3&botai=9&lygis=0`, { w: 960, h: 600 }); await p.waitForFunction(() => window.__nasrai?.busena() && __game?.my);
  for (let i = 0; i < 900; i++) { if (await p.evaluate(() => { const r = __nasrai.zaidimas().net.room; for (let k = 0; k < 120 && r.w.phase !== 'end'; k++) r.tick(); return r.w.phase === 'end'; })) break; await p.waitForTimeout(15); }
  await p.waitForSelector('.endscr.on', { timeout: 15000 }); const a = await p.evaluate((k) => localStorage[k], K); ok.irase = !!a && JSON.parse(a).n === 1 && JSON.parse(a).xp.lion > 0;
  await p.goto(URL0); await p.waitForSelector('[data-go=play]'); ok.poPerkrovimo = (await p.evaluate((k) => localStorage[k], K)) === a; const t = await cards(p); ok.rodo = t.length > 50; if (dir) { await p.waitForTimeout(500); await p.screenshot({ path: `${dir}/pazanga-gyvunai.png` }); }
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('[data-go=play]'); ok.isvalyta = (await cards(p)).length > 50;
  await p.evaluate((k) => { localStorage[k] = '{"v":1,"n":"x","ch":[null,5],"xp":{"lion":-4}}'; localStorage['laukinis-lizdas'] = '{{{'; }, K); await p.reload(); await p.waitForSelector('[data-go=play]'); ok.sugadinta = (await cards(p)).length > 50; err.push(...p.errors);
}
{ // uždrausta saugykla: meniu, prisijungimas prie serverio ir mačas
  const p = await page(b, 'about:blank', { w: 960, h: 600 }); await p.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('uždrausta', 'SecurityError'); } }); });
  await p.goto(URL0); await p.waitForSelector('[data-go=play]'); ok.beSaugyklosTinklas = await p.waitForFunction(() => __ui.net.up && __ui.net.id, null, { timeout: 8000 }).then(() => true, () => false); await p.click('[data-go=range]'); ok.beSaugyklosZaidzia = await p.waitForFunction(() => __ui.game?.my, null, { timeout: 15000 }).then(() => true, () => false); err.push(...p.errors);
}
console.log(JSON.stringify(ok), 'klaidos', err.length, err[0] ?? ''); await b.close(); if (Object.values(ok).includes(false) || err.length) process.exit(1);
