// Visų ekranų nuotraukos: node e2e/ekranai.mjs <aplankas> [plotis] [aukštis] [lt|en]
import { launch, page } from './lib.mjs';
const [dir, W = '1440', H = '900', lang = 'lt'] = process.argv.slice(2), URL0 = process.env.URL0 ?? 'http://localhost:5173/', k = `${W}${lang === 'en' ? 'en' : ''}`;
const b = await launch(), p = await page(b, 'about:blank', { w: +W, h: +H }); await p.goto(URL0); if (lang === 'en') { await p.waitForSelector('[data-go=play]'); await p.evaluate(() => { __ui.settings.lang = 'en'; const s = JSON.stringify(__ui.settings); for (const q in localStorage) if (localStorage[q]?.includes?.('"binds"')) localStorage.setItem(q, s); }); await p.reload(); }
const S = (n) => p.screenshot({ path: `${dir}/${k}-${n}.png` });
await p.waitForSelector('[data-go=play]'); await p.waitForTimeout(1500); await S('namai');
for (const n of ['play', 'animals', 'help', 'settings']) { await p.click(`[data-go=${n}]`); await p.waitForTimeout(700); await S(n); await p.click('.head .icon'); await p.waitForSelector('[data-go=play]'); }
await p.click('[data-go=play]'); await p.click('[data-act=room]'); await p.waitForTimeout(1500); await S('laukiamasis');
await p.goto(`${URL0}?testas=1&gyvunas=lion&zemelapis=jungle&seed=3&botai=9&pasirengimas=30`); await p.waitForFunction(() => window.__nasrai?.busena()); await p.waitForTimeout(800); if (!(await p.$('.shop.on'))) await p.keyboard.press('KeyB'); await p.waitForTimeout(600); await S('priedai'); await p.keyboard.press('KeyB'); await p.waitForTimeout(500); await S('zaidimas');
await p.keyboard.down('Tab'); await p.waitForTimeout(400); await S('lentele'); await p.keyboard.up('Tab'); await p.keyboard.press('Escape'); await p.waitForTimeout(400); await S('pauze');
console.log(k, 'klaidos', p.errors.length, p.errors[0] ?? ''); await b.close(); if (p.errors.length) process.exit(1);
