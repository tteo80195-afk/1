import type * as THREE from 'three';
import type { Net } from './net.ts';
/** Kompiuterio matuoklis: ta pati dešimties gyvūnų kova po 10 s kiekviena kokybe. Viskas lieka naršyklėje. */
export interface Bench { q: number; at: number; last: number; mix: number; list: number[]; res: { fps: number; low: number }[] }
export const WARM = 1500, SPAN = 10000;
export const newBench = (): Bench => ({ q: 0, at: 0, last: 0, mix: 0, list: [], res: [] });
/** Vidurkis ir blogiausio 1 % kadrų vidurkis. */
export const sum = (L: number[]) => { const s = [...L].sort((a, b) => b - a), k = Math.max(1, Math.ceil(s.length / 100)); const n = (v: number) => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); return { fps: n((1000 * L.length) / L.reduce((a, b) => a + b, 0)), low: n((1000 * k) / s.slice(0, k).reduce((a, b) => a + b, 0)) }; };
/** Aukščiausia kokybė, kuria kova sklandi; jei tokios nėra – žema. */
export const advise = (r: { fps: number; low: number }[]) => { for (let q = 2; q > 0; q--) if (r[q] && r[q].fps >= 55 && r[q].low >= 35) return q; return 0; };
export const gpuName = (r: THREE.WebGLRenderer) => { const g = r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); };
/** Grumtynės centre: visi gyvi ir greta, kad kiekviena kokybė būtų matuojama vienodai. */
export function brawl(net: Net, me: number, first: boolean) {
  const w = net.room?.w; if (!w) return; w.timer = 80; const c = w.map.centre;
  w.players.forEach((p, i) => { p.hp = p.maxHp; if (!p.alive) w.spawn(p); const own = p.id === me, k = (i / w.players.length) * 6.28; if (first || own || Math.hypot(p.x - c.x, p.z - c.z) > 9) { p.x = own ? c.x - 7 : c.x + Math.cos(k) * 4; p.z = own ? c.z : c.z + Math.sin(k) * 4; p.y = w.space.floor(p.x, p.z, 0.4, c.y + 1); p.vx = p.vy = p.vz = 0; } });
}
