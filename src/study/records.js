// Datos ng testing. Walang DOM dito para madaling i-test.
import { QUIZ } from '../data/quiz.js';

export const LEVEL_COUNT = 8, UNKNOWN = -1;
export const CODE_OK = /^[A-Z0-9-]{2,12}$/;
const LETTERS = 'ACDEFGHJKMNPQRTUVWXY34679'; // walang madaling mapagkamalan gaya ng O at 0
export const newCode = (taken = {}) => { let c; do c = 'K-' + Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); while (taken[c]); return c; };

export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** answers: { [id ng tanong]: index ng choice, o UNKNOWN }. Index 0 ang tama. */
export const newTest = () => ({ order: shuffle(QUIZ.map(q => q.id)), answers: {}, sec: 0, lang: null, start: new Date().toISOString(), end: null });
export const newPerson = code => ({ code, created: new Date().toISOString(), pre: null, post: null, levels: {} });
export const scoreTest = test => test?.end ? QUIZ.filter(q => test.answers[q.id] === 0).length : null;
export const levelsDone = p => Object.keys(p.levels.java ?? {}).filter(n => n <= LEVEL_COUNT).length;

/** Itala ang isang natapos na level. Hiwalay ang unang subok dahil iyon ang patas ikumpara. */
export function recordLevel(p, lang, n, { score, miss, sec }) {
  const all = p.levels[lang] ??= {}, old = all[n];
  all[n] = old ? { ...old, best: Math.max(old.best, score), tries: old.tries + 1 } : { first: score, best: score, miss, sec, tries: 1 };
}

const cell = v => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
export function toCSV(people) {
  const cols = [['code', p => p.code], ['created', p => p.created]];
  for (const k of ['pre', 'post']) cols.push([`${k}_lang`, p => p[k]?.lang], [`${k}_score`, p => scoreTest(p[k])], [`${k}_sec`, p => p[k]?.end ? Math.round(p[k].sec) : ''],
    [`${k}_unknown`, p => p[k]?.end ? Object.values(p[k].answers).filter(a => a === UNKNOWN).length : ''], [`${k}_finished`, p => p[k]?.end]);
  cols.push(['max_score', () => QUIZ.length], ['gain', p => p.pre?.end && p.post?.end ? scoreTest(p.post) - scoreTest(p.pre) : ''], ['levels_done', levelsDone]);
  for (let n = 1; n <= LEVEL_COUNT; n++) for (const f of ['first', 'best', 'miss', 'sec', 'tries']) cols.push([`l${n}_${f}`, p => p.levels.java?.[n]?.[f]]);
  // 1 = tama, 0 = mali o "hindi ko alam"
  for (const k of ['pre', 'post']) for (const q of QUIZ) cols.push([`${k}_q${q.id}`, p => p[k]?.end ? Number(p[k].answers[q.id] === 0) : '']);
  return [cols.map(c => c[0]), ...people.map(p => cols.map(c => c[1](p)))].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
