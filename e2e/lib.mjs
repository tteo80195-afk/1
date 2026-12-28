// Bendri naršyklės testų pagalbininkai
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
export const launch = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
export const page = async (b, url, o = {}) => {
  const c = await b.newContext({ viewport: { width: o.w ?? 1440, height: o.h ?? 900 }, deviceScaleFactor: o.dpr ?? 1 }), p = await c.newPage(); p.errors = [];
  if (o.store) await c.addInitScript((s) => { for (const k in s) if (!localStorage.getItem(k)) localStorage.setItem(k, s[k]); }, o.store);
  p.on('console', (m) => { if (m.type() === 'error') p.errors.push(m.text().slice(0, 900)); }); p.on('pageerror', (e) => p.errors.push(e.stack?.slice(0, 900) ?? e.message));
  await p.goto(url); return p;
};
