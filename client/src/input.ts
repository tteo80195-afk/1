import { B } from '../../shared/movement.ts';
import { settings, type Bind } from './settings.ts';
/** Klaviatūra ir pelė. Trumpi paspaudimai įsimenami iki artimiausio žingsnio. */
export class Controls {
  keys = new Set<string>(); tapped = new Set<string>(); yaw = 0; pitch = 0; locked = false; enabled = false; onKey: (b: Bind | string, down: boolean, e: KeyboardEvent) => void = () => {}; onLock: (l: boolean) => void = () => {}; onClick: (b: number) => void = () => {};
  constructor(public el: HTMLElement) {
    addEventListener('keydown', (e) => { const typing = (e.target as HTMLElement)?.tagName === 'INPUT'; if (typing) return; if (this.enabled && ['Tab', 'Space', 'AltLeft'].includes(e.code)) e.preventDefault(); if (e.repeat) return; this.keys.add(e.code); this.tapped.add(e.code); this.onKey(this.name(e.code) ?? e.code, true, e); });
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
  sample() {
    let b = 0; if (this.enabled) { if (this.has('jump')) b |= B.jump; if (this.locked && (this.keys.has('Mouse0') || this.tapped.has('Mouse0'))) b |= B.atk; if (this.has('q')) b |= B.q; if (this.has('e') || this.tapped.has('Mouse2')) b |= B.e; if (this.has('c')) b |= B.c; if (this.has('x')) b |= B.x; if (this.has('use')) b |= B.use; if (this.has('walk')) b |= B.walk; }
    const mx = this.enabled ? (this.has('fwd') ? 1 : 0) - (this.has('back') ? 1 : 0) : 0, mz = this.enabled ? (this.has('right') ? 1 : 0) - (this.has('left') ? 1 : 0) : 0; this.tapped.clear(); return { b, mx, mz, yaw: this.yaw, pitch: this.pitch };
  }
}
