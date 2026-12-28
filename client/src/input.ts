import { B } from '../../shared/movement.ts';
import { settings, type Bind } from './settings.ts';
/** Klaviatūra ir pelė. Trumpi paspaudimai įsimenami iki artimiausio žingsnio. */
export class Controls {
  keys = new Set<string>(); tapped = new Set<string>(); yaw = 0; pitch = 0; locked = false; enabled = false; onKey: (b: Bind | string, down: boolean, e: KeyboardEvent) => void = () => {}; onLock: (l: boolean) => void = () => {}; onClick: (b: number) => void = () => {};
  constructor(public el: HTMLElement) {
    addEventListener('keydown', (e) => { const typing = (e.target as HTMLElement)?.tagName === 'INPUT'; if (typing) return; if (this.enabled && ['Tab', 'Space', 'AltLeft'].includes(e.code)) e.preventDefault(); if (e.repeat) return; if (this.enabled && e.code === settings.binds.walk) this.quiet = !this.quiet; this.keys.add(e.code); this.tapped.add(e.code); this.onKey(this.name(e.code) ?? e.code, true, e); });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); this.onKey(this.name(e.code) ?? e.code, false, e); });
    addEventListener('blur', () => this.keys.clear());
    addEventListener('mousedown', (e) => { if (!this.locked) return; this.keys.add('Mouse' + e.button); this.tapped.add('Mouse' + e.button); this.onClick(e.button); });
    addEventListener('mouseup', (e) => this.keys.delete('Mouse' + e.button));
    addEventListener('contextmenu', (e) => { if (this.enabled) e.preventDefault(); });
    addEventListener('mousemove', (e) => { if (!this.locked) return; const s = 0.0022 * settings.sens; if (Math.abs(e.movementX) > 500 || Math.abs(e.movementY) > 500) return; this.yaw += e.movementX * s; this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - e.movementY * s * (settings.invert ? -1 : 1))); });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === this.el; if (!this.locked) this.keys.clear(); this.onLock(this.locked); });
  }
  private name(c: string) { return (Object.keys(settings.binds) as Bind[]).find((k) => settings.binds[k] === c); }
  lock() { try { const p = this.el.requestPointerLock() as unknown as Promise<void> | undefined; p?.catch?.(() => {}); } catch { /* naršyklė neleido */ } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  has(b: Bind) { const c = settings.binds[b]; return this.keys.has(c) || this.tapped.has(c); }
  /** Žaidimų pultelis: kairė svirtis – judėti, dešinė – žiūrėti. Mygtukai: A šuolis, B atšokis, X kiaušinis, Y ypatingas, LB LT RB gebėjimai, RT pulti. */
  private padB = 0; pad = false; /** Tylus ėjimas įjungiamas ir išjungiamas. */ quiet = false;
  private gamepad(o: { b: number; mx: number; mz: number }) {
    const g = [...(navigator.getGamepads?.() ?? [])].find((q) => q?.connected && q.mapping === 'standard'); if (!g) { this.pad = false; return; }
    const ax = (i: number) => { const v = g.axes[i] ?? 0; return Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84; }, on = (i: number) => (g.buttons[i]?.value ?? 0) > 0.35;
    let now = 0; for (let i = 0; i < 16; i++) if (on(i)) now |= 1 << i; const press = now & ~this.padB; this.padB = now; if (now || g.axes.some((v) => Math.abs(v) > 0.3)) this.pad = true;
    const key = (i: number, k: Bind | string) => { if (press & (1 << i)) this.onKey(k, true, new KeyboardEvent('keydown', { code: k === 'pause' ? 'Escape' : '' })); };
    key(9, 'pause'); key(12, 'mark'); key(13, 'shop'); if (press & 256) this.onKey('board', true, new KeyboardEvent('keydown')); if (!(now & 256) && this.boardOn) this.onKey('board', false, new KeyboardEvent('keyup')); this.boardOn = !!(now & 256);
    if (!this.enabled) return; const x = ax(2), y = ax(3), s = 0.055 * settings.sens; this.yaw += x * Math.abs(x) * s; this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - y * Math.abs(y) * s * 0.7 * (settings.invert ? -1 : 1)));
    if (ax(0) || ax(1)) { o.mx = -ax(1); o.mz = ax(0); } for (const [i, b] of [[0, B.jump], [1, B.hop], [2, B.use], [3, B.x], [4, B.q], [5, B.e], [6, B.c], [7, B.atk]] as const) if (on(i)) o.b |= b; if (press & 1024) this.quiet = !this.quiet;
  }
  private boardOn = false;
  sample() {
    let b = 0; if (this.enabled) { if (this.has('jump')) b |= B.jump; if (this.locked && (this.keys.has('Mouse0') || this.tapped.has('Mouse0'))) b |= B.atk; if (this.has('q')) b |= B.q; if (this.has('e') || this.tapped.has('Mouse2')) b |= B.e; if (this.has('c')) b |= B.c; if (this.has('x')) b |= B.x; if (this.has('use')) b |= B.use; if (this.quiet) b |= B.walk; if (this.has('hop')) b |= B.hop; }
    const mx = this.enabled ? (this.has('fwd') ? 1 : 0) - (this.has('back') ? 1 : 0) : 0, mz = this.enabled ? (this.has('right') ? 1 : 0) - (this.has('left') ? 1 : 0) : 0; this.tapped.clear(); const o = { b, mx, mz }; this.gamepad(o); return { ...o, yaw: this.yaw, pitch: this.pitch };
  }
}
