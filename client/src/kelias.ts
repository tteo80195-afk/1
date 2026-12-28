import * as THREE from 'three';
import { ANIMALS } from '../../shared/animals.ts';
import { navFor, type Nav } from '../../shared/nav.ts';
import { F } from '../../shared/protocol.ts';
import type { Game } from './game.ts';
import { t } from './i18n.ts';

export interface Goal { x: number; y: number; z: number; text: string; c: string }
const N = 16, WAIT = 13; // laukiame su komanda savo pusėje, ne vieni atvirame centre
/** Ką daryti dabar ir kur eiti: vienas tikslas su atstumu ir rodyklių takelis žemėje. */
export class Guide {
  goal: Goal | null = null; shown = false; mesh: THREE.InstancedMesh; private nav: Nav | null = null; private navA = ''; private t = 0; private stuck = 0; private help = 0; private pts: [number, number, number, number][] = []; private site = ''; private brk = new Map<number, number>(); private col = new THREE.Color(); private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private s = new THREE.Vector3(); private p = new THREE.Vector3();
  constructor(private g: Game) {
    const sh = new THREE.Shape(); sh.moveTo(0.34, 0); sh.lineTo(-0.1, 0.36); sh.lineTo(-0.3, 0.36); sh.lineTo(0.06, 0); sh.lineTo(-0.3, -0.36); sh.lineTo(-0.1, -0.36); sh.closePath(); const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: -4 }), N); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.setColorAt(0, this.col); g.scene.add(this.mesh);
    g.map.solids.filter((s) => s.kind === 'break').forEach((s, i) => this.brk.set(s.id, i));
  }
  private mask() { let m = 0; for (const s of this.g.map.solids) if (s.kind === 'break' && s.dead) m |= 1 << this.brk.get(s.id)!; return m; }
  private field(x: number, z: number, y = 0) { const n = this.nav!; return n.field(n.node(x, y, z), this.mask()); }
  /** Vienas tikslas pagal kiaušinio būseną. */
  private pick(): Goal | null {
    const g = this.g, H = g.hud, e = H.egg, L = g.lesson, c = g.map.centre; if (L) return L[0] < 8 ? { x: L[2], y: 0, z: L[3], text: '', c: 'egg' } : null;
    if (g.mode === 'quick') return { ...c, text: H.cap.own === g.team ? t('Laikyk Lizdą', 'Hold the Nest') : t('Užimk Lizdą', 'Take the Nest'), c: H.cap.own === g.team ? 'ours' : H.cap.own >= 0 ? 'theirs' : 'egg' };
    if (g.mode !== 'classic' || H.over || H.phase === 'post' || H.phase === 'end' || e.st === 'done') return g.mode === 'classic' && H.over && H.phase === 'live' ? { ...c, text: t('Kovok', 'Fight'), c: 'theirs' } : null;
    const P = g.pred, near = () => { const n = this.nav!, i = n.node(P.x, P.y, P.z), d = g.map.sites.map((s) => ({ s, d: n.field(n.node(s.x, 0, s.z), this.mask())[i] - (s.id === this.site ? 6 : 0) })).sort((a, b) => a.d - b.d)[0].s; this.site = d.id; return d; };
    if (H.phase === 'buy' || (e.st === 'none' && e.t > 1)) return { x: c.x + (g.team ? WAIT : -WAIT), y: 0, z: c.z, text: H.phase === 'live' ? `${t('Palauk čia', 'Wait here')} ${Math.ceil(e.t)} s` : t('Čia lauksime kiaušinio', 'We wait for the egg here'), c: 'egg' };
    if (e.st === 'none') return { ...c, text: H.phase === 'live' ? `${t('Kiaušinis po', 'Egg in')} ${Math.max(1, Math.ceil(e.t))} s` : t('Čia atsiras kiaušinis', 'The egg appears here'), c: 'egg' };
    if (e.st === 'ground') return { x: e.x, y: e.y, z: e.z, text: t('Paimk kiaušinį', 'Take the egg'), c: 'egg' };
    if (e.st === 'placed') return { x: e.x, y: e.y, z: e.z, text: e.team === g.team ? t('Saugok kiaušinį', 'Guard the egg') : t('Išplėšk kiaušinį', 'Loot the egg'), c: e.team === g.team ? 'ours' : 'theirs' };
    if (e.by === g.me) { const s = near(); return { x: s.x, y: 0, z: s.z, text: t('Nešk į Lizdą', 'Carry to the Nest'), c: 'ours' }; }
    const q = g.ents.get(e.by); if (q && q.info.team === g.team) return { ...q.pose, text: t('Lydėk nešėją', 'Escort the carrier'), c: 'ours' };
    if (q && q.seen && q.f & F.alive) return { ...q.pose, text: t('Atimk kiaušinį', 'Get the egg back'), c: 'theirs' };
    const s = near(); return { x: s.x, y: 0, z: s.z, text: t('Saugok Lizdą', 'Defend the Nest'), c: 'theirs' };
  }
  update(dt: number, alive: boolean) {
    const g = this.g, P = g.pred; if (g.mode === 'range') return; if (this.navA !== P.animal) { this.navA = P.animal; this.nav = navFor(g.map, g.space, P.animal, this.brk); this.t = 0; }
    this.goal = this.pick(); const a = ANIMALS[P.animal], push = Math.abs(g.ctl.has('fwd') ? 1 : 0) + (g.ctl.has('left') || g.ctl.has('right') ? 1 : 0) > 0;
    // įsirėmęs į sieną žaidėjas takelį pamato bet kuriame raunde
    this.stuck = alive && g.hud.phase === 'live' && push && Math.hypot(P.vx, P.vz) < a.speed * 0.12 ? this.stuck + dt : 0; if (this.stuck > 1.2) this.help = 6; this.help = Math.max(0, this.help - dt);
    const G = this.goal, d = G ? Math.hypot(G.x - P.x, G.z - P.z) : 0; this.shown = alive && !!G && d > 4 && (!!g.lesson || this.help > 0 || (g.mode === 'classic' ? g.hud.round <= 2 : g.time < 60)); this.mesh.visible = this.shown; if (!this.shown || !G) { this.pts = []; return; }
    this.t -= dt; if (this.t <= 0) { this.t = 0.2; this.trace(G); }
    let n = 0; for (const [x, y, z, yaw] of this.pts) { if (Math.hypot(x - P.x, z - P.z) < a.r + 0.5) continue; if (n >= N) break; const w = 0.5 + 0.5 * Math.cos(g.time * 6 - n * 0.75), k = 0.85 + w * 0.25, f = 1 - n / (N + 3); this.p.set(x, y + 0.09, z); this.q.setFromEuler(this.e.set(0, -yaw, 0)); this.s.set(k, 1, k); this.mesh.setMatrixAt(n, this.m.compose(this.p, this.q, this.s)); this.mesh.setColorAt(n, this.col.setHex(G.c === 'theirs' ? 0xff6a3a : G.c === 'ours' ? 0x3fe0c0 : 0xffb21e).multiplyScalar((0.55 + w * 0.75) * f)); n++; }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  private trace(G: Goal) {
    const n = this.nav!, P = this.g.pred, D = this.field(G.x, G.z, G.y), mask = this.mask(); let i = n.node(P.x, P.y, P.z); const L: number[][] = [[P.x, Math.max(0, this.g.space.floor(P.x, P.z, 0.2, P.y + 0.3)), P.z]];
    for (let k = 0; k < 30 && i >= 0; k++) { const j = n.next(i, D, mask, 1, false).i; if (j === i) break; i = j; const q = n.pos(i); L.push([q.x, q.y, q.z]); }
    if (L.length < 34 && D[i] < 1.5) L.push([G.x, L[L.length - 1][1], G.z]);
    // suapvaliname tinklelio kampus ir išdėstome rodykles kas 1,15 m
    for (let r = 0; r < 3; r++) for (let k = 1; k < L.length - 1; k++) if (Math.abs(L[k - 1][1] - L[k + 1][1]) < 0.5) { L[k][0] = (L[k - 1][0] + L[k][0] * 2 + L[k + 1][0]) / 4; L[k][2] = (L[k - 1][2] + L[k][2] * 2 + L[k + 1][2]) / 4; }
    const out: [number, number, number, number][] = []; let left = 1.4; for (let k = 1; k < L.length; k++) { const A = L[k - 1], B = L[k], l = Math.hypot(B[0] - A[0], B[2] - A[2]), yaw = Math.atan2(B[2] - A[2], B[0] - A[0]); let u = left; while (u <= l) { const f = u / l, x = A[0] + (B[0] - A[0]) * f, z = A[2] + (B[2] - A[2]) * f; out.push([x, Math.max(0, this.g.space.floor(x, z, 0.15, Math.max(A[1], B[1]) + 0.4)), z, yaw]); u += 1.15; } left = u - l; }
    this.pts = out;
  }
}
