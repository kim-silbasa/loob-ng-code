import tl from './tl.js';
import en from './en.js';

const all = { tl, en };
let cur = 'tl';
export const getLang = () => cur;
export function setLang(l) { if (all[l]) cur = l; }

/** Mga salita sa loob ng halimbawang code: words().allowance atbp. */
export const words = () => pickWords(all[cur]);
export const pickWords = s => Object.fromEntries(Object.entries(s).filter(([k]) => k.startsWith('word.')).map(([k, v]) => [k.slice(5), v]));

/** Kunin ang text sa napiling wika. Halimbawa: t('boxes.held', { v: '18' }) */
export function t(key, vars = {}) {
  const s = all[cur][key];
  if (s === undefined) throw new Error(`Walang text para sa "${key}" (${cur})`);
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}
