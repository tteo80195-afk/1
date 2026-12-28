// Visi naršyklės bandymai su surinktu žaidimu: npm run build && npm run e2e
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const PORT = process.env.PORT ?? '8091', URL0 = `http://localhost:${PORT}/`, dir = process.env.NUOTRAUKOS ?? 'e2e/nuotraukos'; mkdirSync(dir, { recursive: true });
const srv = spawn('node', ['dist/server.mjs'], { env: { ...process.env, PORT }, stdio: 'inherit' });
const run = (f, ...a) => new Promise((r) => { const t = Date.now(), p = spawn('node', [`e2e/${f}.mjs`, ...a], { env: { ...process.env, URL0 } }); let out = ''; p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d)); p.on('close', (c) => { console.log(`${c ? 'BLOGAI' : 'GERAI '} ${f} ${a.join(' ')} (${Math.round((Date.now() - t) / 1000)} s)\n${out.trim()}\n`); r(c); }); });
for (let i = 0; i < 40; i++) { try { if ((await fetch(URL0 + 'health')).ok) break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
let bad = 0; for (const L of [[['tinklas', dir]], [['ekranai', dir], ['smugis', 'lion', dir]], [['pamoka', dir]], [['pultelis'], ['versija']], [['vardai', dir], ['telefonas', dir]], [['garsai']], [['nuoroda', dir]], [['matuoklis', dir]], [['saugykla', dir]], [['poligonas', dir]], [['naujokas', 'coast', 'lion', '1']], [['pilnos', 'bear', dir]], [['raundai', 'bear', 'coast', '3', '170', dir]]]) bad += (await Promise.all(L.map((a) => run(...a)))).filter(Boolean).length;
srv.kill(); process.exit(bad ? 1 : 0);
