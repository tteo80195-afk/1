import type { Controls } from './input.ts';
import type { Net } from './net.ts';
import type { Game } from './game.ts';
import { B } from '../../shared/movement.ts';

export interface TestInput { priekin?: number; sonu?: number; posukis?: number; pakreipimas?: number; suolis?: boolean; tyliai?: boolean; atsokis?: boolean; puolimas?: boolean; g1?: boolean; g2?: boolean; g3?: boolean; ypatingas?: boolean; naudoti?: boolean }
const pct = (L: number[], q: number) => { const s = [...L].sort((a, b) => a - b); return +(s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? 0).toFixed(2); };

/** window.__nasrai – tik automatiniams bandymams (?testas=1). posukis ir pakreipimas – radianais, absoliutūs. */
export function installTest(o: { net: Net; ctl: Controls; game: () => Game | null; frames: number[]; perf: { fps: number; calls: number; tris: number } }) {
  const inp: TestInput = {}, ctl = o.ctl, own = ctl.sample.bind(ctl);
  ctl.sample = () => {
    const s = own(); if (inp.posukis !== undefined) s.yaw = ctl.yaw = inp.posukis; if (inp.pakreipimas !== undefined) s.pitch = ctl.pitch = inp.pakreipimas;
    s.mx = inp.priekin ?? s.mx; s.mz = inp.sonu ?? s.mz;
    for (const [k, b] of [['suolis', B.jump], ['tyliai', B.walk], ['atsokis', B.hop], ['puolimas', B.atk], ['g1', B.q], ['g2', B.e], ['g3', B.c], ['ypatingas', B.x], ['naudoti', B.use]] as const) if (inp[k]) s.b |= b;
    return s;
  };
  const PH: Record<string, string> = { buy: 'pasirengimas', live: 'kova', post: 'po raundo', end: 'pabaiga' };
  (window as unknown as Record<string, unknown>).__nasrai = {
    busena() {
      const r = o.net.room, w = r?.w; if (!r || !w) return null; const e = w.egg;
      return { tikas: w.tick, faze: PH[w.phase], laikas: +w.timer.toFixed(3), raundas: w.round, rezultatas: [...w.score], as: o.game()?.me,
        kiausinis: { busena: e.st, komanda: e.team, x: e.x, y: e.y, z: e.z, silta: [...e.warm], lizdas: e.site },
        zaidejai: w.players.map((p) => ({ id: p.id, komanda: p.team, gyvunas: p.animal, x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz, kryptis: p.yaw, gyvybes: p.hp, gyvybesMax: p.maxHp, gyvas: p.alive, ant_zemes: p.ground, lasai: p.drops, energija: p.ult, atsinaujina: [...p.cd] })),
        ivykiai: r.log.slice(-200) };
    },
    kadrai() { const r = o.net.room; return { fps: o.perf.fps, kadroMsP50: pct(o.frames, 0.5), kadroMsP95: pct(o.frames, 0.95), simMsP95: pct(r?.stepLog ?? [], 0.95), piesimoKvietimai: o.perf.calls, trikampiai: o.perf.tris }; },
    ivestis(i: TestInput) { for (const k in i) { const v = i[k as keyof TestInput]; if (v === undefined || v === null) delete inp[k as keyof TestInput]; else (inp as Record<string, unknown>)[k] = v; } },
    /** Tik bandymams: perkelia veikėją (matuojant judėjimą ir fotografuojant vietas). */
    perkelk(id: number, x: number, z: number, y = 0) { const p = o.net.room?.w?.get(id); if (p) { p.x = x; p.z = z; p.y = y; p.vx = p.vy = p.vz = 0; } },
    /** Laisva kamera nuotraukoms: [x, y, z, kryptis, pakreipimas] arba null. */
    kamera(v: number[] | null) { const g = o.game(); if (g) g.freeCam = v; },
    pasaulis: () => o.net.room?.w ?? null, zaidimas: () => o.game(),
  };
}
