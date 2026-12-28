import type { Lang } from './i18n.ts';
export const BINDS = { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', walk: 'ShiftLeft', q: 'KeyQ', e: 'KeyE', c: 'KeyC', x: 'KeyX', use: 'KeyF', shop: 'KeyB', board: 'Tab', mark: 'KeyZ', chat: 'Enter' };
export type Bind = keyof typeof BINDS;
export interface Settings { v: number; lang: Lang; name: string; sens: number; invert: boolean; master: number; sfx: number; music: number; quality: number; fov: number; shake: number; flash: boolean; ally: string; fps: boolean; dmg: boolean; cross: string; enemy: string; bloom: boolean; binds: Record<Bind, string>; animal: string; skins: Record<string, number>; token: string; tips: boolean; lesson: boolean; matches: number }
const DEF: Settings = { v: 1, lang: 'lt', name: '', sens: 1, invert: false, master: 0.8, sfx: 0.9, music: 0.4, quality: 3, fov: 78, shake: 1, flash: true, ally: '#3fe0d0', fps: false, dmg: true, cross: '#ffffff', enemy: '#ff4a2e', bloom: true, binds: { ...BINDS }, animal: 'lion', skins: {}, token: '', tips: true, lesson: false, matches: 0 };
const KEY = 'laukinis-lizdas';
export const settings: Settings = (() => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return { ...DEF, ...s, binds: { ...BINDS, ...(s.binds ?? {}) }, skins: { ...(s.skins ?? {}) } }; } catch { return { ...DEF, binds: { ...BINDS }, skins: {} }; } })();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* privatus režimas */ } };
export const keyName = (c: string) => c.replace(/^Key|^Digit/, '').replace('ShiftLeft', 'Shift').replace('ControlLeft', 'Ctrl').replace('Space', '␣').replace('Mouse0', 'LMB').replace('Mouse2', 'RMB').replace('Arrow', '');
