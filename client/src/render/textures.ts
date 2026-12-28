import * as THREE from 'three';
import { rng } from '../../../shared/math.ts';
type Ctx = CanvasRenderingContext2D;
const cache = new Map<string, THREE.CanvasTexture>();
function make(k: string, draw: (c: Ctx, S: number, r: () => number) => void, S = 512) {
  let t = cache.get(k); if (t) return t;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!; draw(c, S, rng(k.length * 977 + k.charCodeAt(0) * 31 + k.charCodeAt(k.length - 1)));
  t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(k, t); return t;
}
const grey = (v: number, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
/** Dėmės, kurios susijungia per kraštus. */
function blobs(c: Ctx, S: number, r: () => number, n: number, rad: [number, number], col: () => string) {
  for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, q = rad[0] + r() * (rad[1] - rad[0]); c.fillStyle = col(); for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx < -q || x + dx > S + q || y + dy < -q || y + dy > S + q) continue; c.beginPath(); c.ellipse(x + dx, y + dy, q, q * (0.6 + r() * 0.01), 0, 0, 7); c.fill(); } }
}
function speck(c: Ctx, S: number, r: () => number, n: number, lo: number, hi: number, a: number) { for (let i = 0; i < n; i++) { c.fillStyle = grey(lo + r() * (hi - lo), a); c.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); } }
/** Visos tekstūros piešiamos pilkai – spalvą duoda viršūnės. */
export const tex = {
  planks: () => make('planks', (c, S, r) => {
    const n = 8, h = S / n; for (let i = 0; i < n; i++) { const v = 205 + r() * 38; c.fillStyle = grey(v); c.fillRect(0, i * h, S, h); for (let k = 0; k < 26; k++) { c.strokeStyle = grey(v - 14 - r() * 26, 0.35); c.lineWidth = 0.6 + r() * 1.4; const y = i * h + r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(S * 0.3, y + (r() - 0.5) * 7, S * 0.6, y + (r() - 0.5) * 7, S, y); c.stroke(); } c.fillStyle = 'rgba(30,20,12,.62)'; c.fillRect(0, i * h, S, 3); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, i * h + 3, S, 2); const j = r() * S; c.fillStyle = 'rgba(30,20,12,.5)'; c.fillRect(j, i * h, 3, h); for (const q of [-9, 10]) { c.fillStyle = 'rgba(25,18,14,.75)'; c.beginPath(); c.arc(j + q, i * h + h * 0.3, 2.4, 0, 7); c.arc(j + q, i * h + h * 0.72, 2.4, 0, 7); c.fill(); } } speck(c, S, r, 2500, 90, 255, 0.07);
  }),
  sand: () => make('sand', (c, S, r) => { c.fillStyle = grey(226); c.fillRect(0, 0, S, S); blobs(c, S, r, 60, [20, 90], () => grey(200 + r() * 55, 0.09)); for (let i = 0; i < 46; i++) { const y = (i / 46) * S; c.strokeStyle = grey(i % 2 ? 180 : 250, 0.16); c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= S; x += 16) c.lineTo(x, y + Math.sin((x / S) * Math.PI * 4 + i * 0.6) * 5); c.stroke(); } speck(c, S, r, 9000, 110, 255, 0.16); }),
  stone: () => make('stone', (c, S, r) => {
    c.fillStyle = grey(96); c.fillRect(0, 0, S, S); const rows = 6, h = S / rows; for (let i = 0; i < rows; i++) { let x = -r() * 60; const x0 = x; while (x < S) { const w = 60 + r() * 70, v = 165 + r() * 75; for (const dx of [0, S]) { c.fillStyle = grey(v); c.beginPath(); c.roundRect(x + dx + 3, i * h + 3, Math.min(w, S + x0 - x) - 6, h - 6, 16); c.fill(); c.fillStyle = grey(255, 0.22); c.beginPath(); c.roundRect(x + dx + 8, i * h + 6, Math.min(w, S + x0 - x) - 18, 8, 5); c.fill(); c.fillStyle = grey(0, 0.16); c.beginPath(); c.roundRect(x + dx + 6, i * h + h - 16, Math.min(w, S + x0 - x) - 12, 9, 5); c.fill(); } x += w; if (x >= S + x0) break; } } speck(c, S, r, 6000, 60, 255, 0.12);
  }),
  crate: () => make('crate', (c, S, r) => {
    const n = 5, w = S / n; for (let i = 0; i < n; i++) { const v = 188 + r() * 40; c.fillStyle = grey(v); c.fillRect(i * w, 0, w, S); for (let k = 0; k < 14; k++) { c.strokeStyle = grey(v - 30, 0.35); c.beginPath(); const x = i * w + r() * w; c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 9, S); c.stroke(); } c.fillStyle = 'rgba(30,20,12,.55)'; c.fillRect(i * w, 0, 4, S); }
    c.fillStyle = grey(236); const b = 58; for (const [x, y, W, H] of [[0, 0, S, b], [0, S - b, S, b], [0, 0, b, S], [S - b, 0, b, S]]) { c.fillRect(x, y, W, H); c.strokeStyle = 'rgba(35,22,14,.65)'; c.lineWidth = 5; c.strokeRect(x, y, W, H); } c.save(); c.translate(S / 2, S / 2); c.rotate(Math.PI / 4); c.fillRect(-S * 0.56, -26, S * 1.12, 52); c.strokeRect(-S * 0.56, -26, S * 1.12, 52); c.restore(); c.fillStyle = grey(236); for (const [x, y, W, H] of [[0, 0, S, b], [0, S - b, S, b]]) c.fillRect(x + 3, y + 3, W - 6, H - 6); for (const x of [28, S - 28]) for (const y of [28, S - 28, S / 2]) { c.fillStyle = grey(60); c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); } speck(c, S, r, 3000, 60, 255, 0.09);
  }),
  cracked: () => make('cracked', (c, S, r) => {
    const n = 6, w = S / n; for (let i = 0; i < n; i++) { const v = 170 + r() * 60; c.fillStyle = grey(v); c.fillRect(i * w, 0, w, S); for (let k = 0; k < 14; k++) { c.strokeStyle = grey(v - 45, 0.4); c.beginPath(); const x = i * w + r() * w; c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 9, S); c.stroke(); } c.fillStyle = 'rgba(20,12,8,.8)'; c.fillRect(i * w, 0, 7, S); }
    for (const y of [70, S - 120]) { c.fillStyle = grey(215); c.fillRect(0, y, S, 54); c.strokeStyle = 'rgba(30,18,10,.7)'; c.lineWidth = 4; c.strokeRect(-9, y, S + 18, 54); } c.strokeStyle = 'rgba(12,7,4,.92)'; for (let k = 0; k < 7; k++) { let x = S * (0.2 + r() * 0.6), y = S * (0.2 + r() * 0.6); c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 130; y += (r() - 0.5) * 130; c.lineTo(x, y); } c.stroke(); }
  }),
  ice: () => make('ice', (c, S, r) => { const g = c.createLinearGradient(0, 0, S, S); g.addColorStop(0, grey(225)); g.addColorStop(0.5, grey(250)); g.addColorStop(1, grey(225)); c.fillStyle = g; c.fillRect(0, 0, S, S); blobs(c, S, r, 40, [30, 110], () => grey(r() < 0.5 ? 200 : 255, 0.13)); for (let k = 0; k < 26; k++) { let x = r() * S, y = r() * S; c.strokeStyle = r() < 0.5 ? grey(255, 0.7) : grey(150, 0.4); c.lineWidth = 0.8 + r() * 2.4; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 150; y += (r() - 0.5) * 150; c.lineTo(x, y); } c.stroke(); } speck(c, S, r, 2500, 190, 255, 0.25); }),
  snow: () => make('snow', (c, S, r) => { c.fillStyle = grey(243); c.fillRect(0, 0, S, S); blobs(c, S, r, 70, [20, 110], () => grey(r() < 0.4 ? 215 : 255, 0.1)); speck(c, S, r, 6000, 200, 255, 0.35); }),
  metal: () => make('metal', (c, S, r) => { c.fillStyle = grey(205); c.fillRect(0, 0, S, S); const n = 16, w = S / n; for (let i = 0; i < n; i++) { const g = c.createLinearGradient(i * w, 0, (i + 1) * w, 0); g.addColorStop(0, grey(150)); g.addColorStop(0.35, grey(240)); g.addColorStop(0.65, grey(225)); g.addColorStop(1, grey(140)); c.fillStyle = g; c.fillRect(i * w, 0, w, S); } blobs(c, S, r, 26, [6, 34], () => `rgba(120,70,40,${0.1 + r() * 0.2})`); for (const y of [0, S - 22]) { c.fillStyle = grey(190); c.fillRect(0, y, S, 22); c.fillStyle = grey(60, 0.5); c.fillRect(0, y ? y : 22, S, 4); } speck(c, S, r, 3500, 60, 255, 0.1); }),
  moss: () => make('moss', (c, S, r) => {
    c.fillStyle = grey(70); c.fillRect(0, 0, S, S); const n = 4, h = S / n; for (let i = 0; i < n; i++) for (let k = -1; k < 3; k++) { const w = S / 2, x = k * w + (i % 2) * w * 0.5, v = 160 + ((i * 7 + ((k + 2) % 2) * 5) % 5) * 14; c.fillStyle = grey(v); c.beginPath(); c.roundRect(x + 4, i * h + 4, w - 8, h - 8, 9); c.fill(); c.strokeStyle = grey(255, 0.25); c.lineWidth = 4; c.strokeRect(x + 26, i * h + 26, w - 52, h - 52); c.strokeStyle = grey(0, 0.3); c.lineWidth = 3; c.strokeRect(x + 30, i * h + 30, w - 60, h - 60); }
    blobs(c, S, r, 150, [6, 34], () => `rgba(${90 + r() * 40},${140 + r() * 50},${60 + r() * 30},${0.2 + r() * 0.3})`); speck(c, S, r, 6000, 40, 230, 0.14);
  }),
  dirt: () => make('dirt', (c, S, r) => { c.fillStyle = grey(200); c.fillRect(0, 0, S, S); blobs(c, S, r, 110, [10, 70], () => grey(r() < 0.5 ? 150 : 245, 0.13)); blobs(c, S, r, 70, [4, 26], () => `rgba(110,150,70,${0.12 + r() * 0.25})`); blobs(c, S, r, 80, [2, 7], () => grey(120 + r() * 110, 0.7)); speck(c, S, r, 8000, 70, 255, 0.16); }),
  thatch: () => make('thatch', (c, S, r) => { c.fillStyle = grey(170); c.fillRect(0, 0, S, S); for (let k = 0; k < 9000; k++) { const x = r() * S, y = r() * S, l = 14 + r() * 34; c.strokeStyle = grey(110 + r() * 145, 0.55); c.lineWidth = 1 + r() * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y + l); c.stroke(); } for (let i = 0; i < 4; i++) { c.fillStyle = grey(0, 0.2); c.fillRect(0, i * S / 4, S, 7); } }),
};
/** Dalelių rinkinys: 4×2 langeliai – skritulys, dūmas, plunksna, lapas, žvaigždė, žiedas, snaigė, lašas. */
let atlas: THREE.CanvasTexture | null = null;
export function particleAtlas() {
  if (atlas) return atlas;
  const S = 128, cv = document.createElement('canvas'); cv.width = S * 4; cv.height = S * 2; const c = cv.getContext('2d')!; const at = (i: number, f: () => void) => { c.save(); c.translate((i % 4) * S + S / 2, Math.floor(i / 4) * S + S / 2); f(); c.restore(); };
  const rad = (r: number, a: [number, string][]) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); a.forEach(([s, q]) => g.addColorStop(s, q)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); };
  at(0, () => rad(60, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]));
  at(1, () => { const r = rng(4); for (let i = 0; i < 16; i++) { c.save(); c.translate((r() - 0.5) * 62, (r() - 0.5) * 62); rad(18 + r() * 14, [[0, 'rgba(255,255,255,.42)'], [0.7, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]); c.restore(); } });
  at(2, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(-10, -26, 54, 0); c.quadraticCurveTo(-10, 26, -54, 0); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-54, 0); c.lineTo(50, 0); c.stroke(); });
  at(3, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-46, 10); c.bezierCurveTo(-20, -44, 30, -38, 50, -8); c.bezierCurveTo(26, 34, -18, 36, -46, 10); c.fill(); });
  at(4, () => { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, q = i % 2 ? 15 : i % 4 ? 38 : 58; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); });
  at(5, () => { c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 48, 0, 7); c.stroke(); });
  at(6, () => { c.strokeStyle = '#fff'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 52); c.moveTo(0, 30); c.lineTo(13, 43); c.moveTo(0, 30); c.lineTo(-13, 43); c.stroke(); } });
  at(7, () => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 8, 32, 0, 7); c.fill(); c.beginPath(); c.moveTo(-28, -4); c.quadraticCurveTo(0, -30, 0, -56); c.quadraticCurveTo(0, -30, 28, -4); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(9, 16, 12, 0, 7); c.fill(); });
  atlas = new THREE.CanvasTexture(cv); atlas.colorSpace = THREE.SRGBColorSpace; return atlas;
}
