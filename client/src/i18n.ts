import type { L } from '../../shared/animals.ts';
export type Lang = 'lt' | 'en';
let lang: Lang = 'lt';
export const setLang = (l: Lang) => { lang = l; document.documentElement.lang = l; };
export const getLang = () => lang;
/** Tekstas abiem kalbomis vienoje vietoje. */
export const t = (lt: string, en: string) => (lang === 'lt' ? lt : en);
export const tl = (l: L) => l[lang];
