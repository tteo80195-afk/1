// Naudojimas: node e2e/shot.mjs <url> <failas.png> [plotis] [aukštis] [laukti ms]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, out, w = 1440, h = 900, wait = 500] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => { if (m.type() === 'error') console.log('KLAIDA', m.text()); }); p.on('pageerror', (e) => console.log('KLAIDA', e.message));
await p.goto(url); await p.waitForTimeout(+wait); await p.waitForFunction(() => !('ready' in window) || window.ready, null, { timeout: 20000 }).catch(() => {}); console.log(await p.title()); await p.screenshot({ path: out }); await b.close();
