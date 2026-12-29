import tl from '../src/i18n/tl.js';
import en from '../src/i18n/en.js';
import { pickWords } from '../src/i18n/index.js';
export const WORDS = { tl: pickWords(tl), en: pickWords(en) };
export const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.toSpliced(i, 1)).map(p => [x, ...p]));
