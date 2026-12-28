export type Kid = Node | string | null | undefined | false;
/** Trumpas elementų kūrimas: h('div.klasė', {onclick}, vaikai). Tekstas visada saugus. */
export function h(sel: string, a: Record<string, unknown> = {}, ...kids: (Kid | Kid[])[]): HTMLElement {
  const [tag, ...cls] = sel.split('.'); const e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(a)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener); else if (k === 'html') e.innerHTML = v as string; else if (k in e && k !== 'style' && k !== 'list') (e as unknown as Record<string, unknown>)[k] = v; else e.setAttribute(k, v === true ? '' : String(v)); }
  for (const c of kids.flat()) if (c || c === '') e.append(c as Node | string); return e;
}
export const set = (e: HTMLElement, t: string) => { if (e.textContent !== t) e.textContent = t; };
export const cls = (e: HTMLElement, c: string, on: boolean) => { if (e.classList.contains(c) !== on) e.classList.toggle(c, on); };
