// Vardų ir pokalbio filtras: keiksmažodžių šaknys lietuviškai, angliškai ir rusiškai (lotyniškai).
const ROOTS = ['kurv', 'kurw', 'pyzd', 'pizd', 'bybi', 'byby', 'nachui', 'nahui', 'naxui', 'xuj', 'huj', 'chuj', 'blet', 'blia', 'bliat', 'blyat', 'pidar', 'pider', 'subin', 'pist', 'dalbajob', 'dolbajob', 'ebal', 'jeban', 'debil', 'fuck', 'fuk', 'shit', 'bitch', 'cunt', 'nigg', 'fagg', 'whore', 'slut', 'dick', 'cock', 'pussy', 'asshole', 'penis', 'hitler', 'nazi', 'rape', 'porn'];
// žodžiai, kuriuose šaknis yra atsitiktinė
const FINE = ['blet', 'cunt', 'pist', 'rape', 'blia', 'ebal', 'dick', 'cock', 'huj', 'fuk'];
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' };
const plain = (s: string) => s.toLowerCase().replace(/[013457@$!]/g, (c) => LEET[c]).normalize('NFD').replace(/\p{M}/gu, '');
/** Trumpos, daugiaprasmės šaknys draudžiamos tik kaip atskiras žodis; aiškios – ir viduje, ir su tarpais tarp raidžių. */
export function rude(s: string) {
  const p = plain(s), one = (x: string) => x.replace(/(.)\1+/gu, '$1'), words = p.split(/[^\p{L}]+/u).filter(Boolean), tight = p.replace(/[^\p{L}]/gu, ''), spaced = words.length > 2 && words.every((w) => w.length < 3);
  // „kuuurva“ suspaudžiama; šaknys su dviguba raide lyginamos nesuspaustos, kad nekliūtų nekalti žodžiai
  return ROOTS.some((r) => { const f = one(r) === r ? one : (x: string) => x; return FINE.includes(r) ? words.some((w) => f(w) === r) || (spaced && f(tight) === r) : words.some((w) => f(w).includes(r)) || (spaced && f(tight).includes(r)); });
}
export const mask = (s: string) => (rude(s) ? s.split(/(\s+)/).map((w) => (rude(w) ? '★'.repeat(Math.min(6, w.length)) : w)).join('') : s);
const strip = (s: string) => s.replace(/[\p{Cc}\p{Cf}\p{Co}]/gu, '');
/** Vardas: tik raidės, skaičiai ir keli ženklai, iki 14; netinkamas vardas keičiamas numatytuoju. */
export const cleanName = (s: unknown) => { const n = typeof s === 'string' ? strip(s.slice(0, 200)).replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim() : ''; return n && !rude(n) ? n : 'Žvėris'; };
/** Žinutė: iki 120 ženklų, be valdymo simbolių; jei keiksmas išskaidytas tarpais, paslepiama visa. */
export const cleanChat = (s: string) => { const m = strip(s.slice(0, 400)).replace(/\s+/g, ' ').trim().slice(0, 120), k = mask(m); return rude(k) ? '★★★' : k; };

/** Dažnio riba: per „per“ sekundžių leidžiama „n“ veiksmų. */
export class Limit {
  private at = new Map<string, { n: number; t: number }>();
  ok(k: string, n: number, per: number, now = Date.now()) { const q = this.at.get(k) ?? { n, t: now }; q.n = Math.min(n, q.n + ((now - q.t) / 1000 / per) * n); q.t = now; this.at.set(k, q); if (q.n < 1) return false; q.n--; return true; }
}
