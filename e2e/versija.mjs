// Senas puslapis ir naujas serveris: persikrauna vieną kartą, tada tik praneša (ne begalinis ratas). node e2e/versija.mjs
import { launch, page } from './lib.mjs';
const URL0 = process.env.URL0 ?? 'http://localhost:5173/', b = await launch(), p = await page(b, 'about:blank'); let loads = 0; p.on('load', () => loads++);
await p.routeWebSocket(/\/ws/, (ws) => { const s = ws.connectToServer(); s.onMessage((m) => ws.send(String(m).replace(/("t":"hi","v":")[^"]+/, '$1kita'))); });
await p.goto(URL0); await p.waitForSelector('.toast.on', { timeout: 20000 }); await p.waitForTimeout(1500); const ok = { karta: loads === 2, praneša: /atnaujintas/.test((await p.textContent('.toast').catch(() => '')) ?? '') }; console.log(JSON.stringify(ok), 'įkrauta', loads); await b.close(); if (Object.values(ok).includes(false)) process.exit(1);
