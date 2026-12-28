// PIESK=1 – su vaizdu (nuotraukoms); be jo piešimas išjungtas, kad matuotume tinklą, o ne lėtą kompiuterį
// Dvi tikros naršyklės viename kambaryje su blogu ryšiu: node e2e/tinklas.mjs [aplankas] [delsa] [trukdžiai] [nuostoliai]
import { launch, page } from './lib.mjs';
const [dir = '', lag = '100', jit = '20', loss = '2'] = process.argv.slice(2), URL0 = process.env.URL0 ?? 'http://localhost:5173/', Q = `?delsa=${lag}&trukdziai=${jit}&nuostoliai=${loss}&piesimas=${process.env.PIESK ?? '0'}`;
const store = (name) => ({ 'laukinis-lizdas': JSON.stringify({ v: 1, name, quality: 0, animal: name === 'Ona' ? 'cobra' : 'lion', matches: 9 }) }), ok = {}, t0 = Date.now();
const [b1, b2] = await Promise.all([launch(), launch()]), [A, B] = await Promise.all([page(b1, URL0 + Q, { w: 480, h: 320, store: store('Ona') }), page(b2, URL0 + Q, { w: 480, h: 320, store: store('Jonas') })]);
const S = (p, n) => dir && p.screenshot({ path: `${dir}/${n}.png` }), G = (p, f, a) => p.evaluate(f, a);
await Promise.all([A, B].map((p) => p.waitForFunction(() => __ui.net.up && __ui.net.id)));
await A.click('[data-go=play]'); await A.click('[data-act=room]'); await A.waitForSelector('#code'); const code = await A.textContent('#code');
await B.click('[data-go=play]'); await B.fill('input.code, [data-in=code], .sheet input[maxlength="4"]', code); await B.click('[data-act=join]'); await B.waitForSelector('.lobby'); await B.waitForTimeout(400); await S(A, 'tinklas-laukiamasis');
await B.click('[data-act=ready]'); await A.waitForTimeout(400); await A.click('[data-act=ready]');
await Promise.all([A, B].map((p) => p.waitForFunction(() => __ui.game?.my, null, { timeout: 20000 })));
ok.kambarys = (await G(A, () => __ui.game.team)) !== (await G(B, () => __ui.game.team));
await Promise.all([A, B].map((p) => p.waitForFunction(() => __ui.game.hud.phase === 'live', null, { timeout: 40000 }))); 
// valdymo atsakas: kiek kadrų nuo klavišo iki savo veikėjo judesio
ok.atsakas = await G(A, () => new Promise((r) => { const g = __ui.game, x = g.pred.x, z = g.pred.z; __ui.ctl.enabled = true; let n = 0; const f = () => { n++; if (Math.hypot(g.pred.x - x, g.pred.z - z) > 0.005) r(n); else if (n > 60) r(-1); else requestAnimationFrame(f); }; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); requestAnimationFrame(f); }));
// abu žaidžia: eina link priešų, puola ir naudoja gebėjimus
for (const p of [A, B]) await G(p, () => { const own = __ui.ctl.sample.bind(__ui.ctl); let n = 0; __ui.ctl.sample = () => { const s = own(), g = __ui.game; if (!g || !g.my) return s; n++; let best = null, bd = 1e9; for (const e of g.ents.values()) if (e.info.team !== g.team && e.seen && e.f & 1) { const d = Math.hypot(e.pose.x - g.pred.x, e.pose.z - g.pred.z); if (d < bd) { bd = d; best = e; } } const c = best ? best.pose : { x: g.map.sx / 2, z: g.map.sz / 2, y: 0 }; s.yaw = __ui.ctl.yaw = Math.atan2(c.z - g.pred.z, c.x - g.pred.x) + (best ? 0 : Math.sin(n / 70) * 0.8); s.pitch = __ui.ctl.pitch = best ? Math.atan2(c.y - g.pred.y - 0.6, Math.max(1, bd)) : 0; s.mx = 1; s.mz = Math.sin(n / 40) > 0.4 ? 1 : 0; if (best) s.b |= 2; if (best && n % 90 === 0) s.b |= 8; if (n % 200 < 3) s.b |= 1; return s; }; });
await G(B, () => (__ui.game.fixes.length = 0)); await G(A, () => (__ui.game.fixes.length = 0)); await A.waitForTimeout(22000); await S(A, 'tinklas-a'); await S(B, 'tinklas-b');
const st = (p) => G(p, () => { const g = __ui.game, f = [...g.fixes].sort((a, b) => a - b), q = (u) => +(f[Math.floor(f.length * u)] ?? 0).toFixed(3); return { rtt: Math.round(__ui.net.rtt), p50: q(0.5), p95: q(0.95), max: q(0.999), n: f.length, delsaKadru: +g.interp.toFixed(1), kbs: 0, bytes: __ui.net.bytes, t: performance.now() }; });
const big = await G(A, () => __ui.game.fixes.map((d, i) => [i, +d.toFixed(2)]).filter((q) => q[1] > 0.15)); console.log('didelės', JSON.stringify(big.slice(0, 40)), await G(A, () => [__perf.fps, __ui.net.rtt | 0])); const s1 = await st(A), s2 = await st(B); ok.tinklasTikras = [s1, s2].every((s) => s.rtt >= +lag * 0.8 && s.rtt <= +lag * 1.6); ok.suderinimas = [s1, s2].every((s) => s.p95 < 0.3);
// ta pati baigtis abiejose naršyklėse
await Promise.all([A, B].map((p) => p.waitForFunction(() => __ui.game.hud.score[0] + __ui.game.hud.score[1] >= 1, null, { timeout: 60000 }))); await A.waitForTimeout(300); const sc = await Promise.all([A, B].map((p) => G(p, () => __ui.game.hud.score.join(':')))); ok.baigtis = sc[0] === sc[1];
// puslapis perkraunamas – grįžtama į tą patį mačą
await B.reload(); ok.grizimas = await B.waitForFunction(() => __ui.game?.my, null, { timeout: 15000 }).then(() => true, () => false);
const h = await (await fetch(new URL('/health', process.env.SRV ?? URL0))).json(); console.log(JSON.stringify({ ok, ona: s1, jonas: s2, rezultatas: sc, serveris: h.rooms, sek: Math.round((Date.now() - t0) / 1000) })); const er = [...A.errors, ...B.errors].filter((e) => !/WebSocket/.test(e)); console.log('klaidos', er.length, er[0] ?? '');
await Promise.all([b1.close(), b2.close()]); if (er.length || !ok.kambarys || !ok.suderinimas || !ok.tinklasTikras || !ok.baigtis || !ok.grizimas || ok.atsakas > 2 || ok.atsakas < 1) process.exit(1);
