// Garsai išmatuojami be ausų: pikas, garsumas (garsiausios 125 ms), pagrindinis dažnis, trukmė. node e2e/garsai.mjs [lentele]
import { readFileSync } from 'node:fs';
import { launch, page } from './lib.mjs';
const names = [...new Set([...readFileSync(new URL('../client/src/audio.ts', import.meta.url), 'utf8').matchAll(/case '([\w:]+)':/g)].map((m) => m[1]))];
const b = await launch(), p = await page(b, `${process.env.URL0 ?? 'http://localhost:5173/'}?garsai=1`); await p.waitForFunction(() => window.__garsas);
const T0 = Date.now(), R = await p.evaluate(async (names) => {
  const db = (v) => +(20 * Math.log10(v + 1e-9)).toFixed(1), meas = (d) => {
    let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); const W = 5512, H = 1102; let top = 0, at = 0; for (let i = 0; i + W < d.length; i += H) { let s = 0; for (let k = i; k < i + W; k++) s += d[k] * d[k]; if (s > top) { top = s; at = i; } }
    let end = 0; for (let i = 0; i + 220 < d.length; i += 220) { let s = 0; for (let k = i; k < i + 220; k++) s += d[k] * d[k]; if (Math.sqrt(s / 220) > pk * 0.05) end = i + 220; }
    // energija trečdalio oktavos juostomis; pagrindinis dažnis – stipriausia juosta
    const N = 4096, x = new Float64Array(N); for (let i = 0; i < N; i++) x[i] = (d[at + i] ?? 0) * (0.5 - 0.5 * Math.cos((6.2832 * i) / N)); let bf = 0, be = 0; for (let f = 40; f < 9000; f *= 1.122) { let e = 0; for (let j = 0; j < 3; j++) { const w = (6.283185 * f * (1 + (j - 1) * 0.035)) / 44100; let re = 0, im = 0; for (let i = 0; i < N; i += 1) { re += x[i] * Math.cos(w * i); im += x[i] * Math.sin(w * i); } e += re * re + im * im; } if (e > be) { be = e; bf = f; } }
    return { pikas: db(pk), garsumas: db(Math.sqrt(top / W)), Hz: Math.round(bf), ms: Math.round(end / 44.1) }; };
  const o = {}; for (const n of names) { const L = []; for (let i = 0; i < 2; i++) L.push(meas(await __garsas([n]))); o[n] = Object.fromEntries(Object.keys(L[0]).map((k) => [k, L.map((q) => q[k]).sort((a, b) => a - b)[k === 'pikas' ? 1 : 0]])); }
  o['*10 iš karto'] = meas(await __garsas(['atk:lion', 'atk:bear', 'imp:rhino', 'hitH', 'kill', 'boom', 'roar', 'crash', 'break', 'ult'])); return o; }, names);
if (process.argv[2]) console.log('| Garsas | Pikas, dB | Garsumas, dB | Dažnis, Hz | Trukmė, ms |\n|---|---|---|---|---|\n' + Object.entries(R).map(([n, r]) => `| ${n} | ${r.pikas} | ${r.garsumas} | ${r.Hz} | ${r.ms} |`).join('\n'));
const bad = [], A = names.filter((n) => n.startsWith('atk:')), far = (a, b) => Math.max(a, b) / Math.max(1, Math.min(a, b)) >= 1.25;
for (const [n, r] of Object.entries(R)) { if (r.pikas > -1) bad.push(`${n}: pikas ${r.pikas} dB`); if (n[0] !== '*' && n !== 'kill' && r.garsumas > R.kill.garsumas) bad.push(`${n}: garsumas ${r.garsumas} > nukovimo ${R.kill.garsumas}`); if (r.pikas < -45) bad.push(`${n}: negirdimas`); }
A.forEach((n, i) => A.slice(i + 1).forEach((m) => { if (!far(R[n].Hz, R[m].Hz) && !far(R[n].ms, R[m].ms)) bad.push(`${n} ir ${m} per panašūs: ${R[n].Hz}/${R[m].Hz} Hz, ${R[n].ms}/${R[m].ms} ms`); }));
console.log(`${((Date.now() - T0) / 1000).toFixed(0)} s, garsų ${names.length}, puolimų ${A.length}, blogų ${bad.length}\n${bad.join('\n')}`, 'klaidos', p.errors.length, p.errors[0] ?? ''); await b.close(); if (bad.length || p.errors.length) process.exit(1);
