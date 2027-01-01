// Ang nakasave sa phone. Hindi nagka-crash kahit naka-block ang storage.
import { recordLevel } from './study/records.js';

export function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem('loob-' + key)) ?? fallback; } catch { return fallback; }
}
/** false kapag hindi naisave */
export function save(key, value) {
  try { localStorage.setItem('loob-' + key, JSON.stringify(value)); return true; } catch { return false; }
}

/* ===== mga kalahok sa testing ===== */
let memory = null; // gamit lang kapag ayaw mag-save ng phone
export const study = { ok: true, get all() { return memory ?? load('study', { active: null, people: {} }); } };
const write = s => { study.ok = save('study', s); memory = study.ok ? null : s; };
export const activePerson = () => { const s = study.all; return s.people[s.active] ?? null; };
export function savePerson(p) { const s = study.all; s.people[p.code] = p; s.active = p.code; write(s); }
export function closePerson() { const s = study.all; s.active = null; write(s); }
export const wipeStudy = () => write({ active: null, people: {} });

/* ===== score: sa kalahok kung may naka-testing, kung hindi ay sa phone ===== */
const scores = lang => { const p = activePerson(); return p ? Object.fromEntries(Object.entries(p.levels[lang] ?? {}).map(([n, l]) => [n, l.best])) : load('progress', {})[lang] ?? {}; };
export const getScore = (lang, level) => scores(lang)[level] ?? 0;
export const countDone = lang => Object.keys(scores(lang)).length;
export const hasProgress = () => Object.keys(load('progress', {})).length > 0;
/** Balik sa Level 1 ang laro sa phone na ito, pati ang tutorial. Hindi ginagalaw ang mga kalahok sa testing. */
export const resetGame = () => save('progress', {}) && save('tutorial', false);
export function setScore(lang, level, score, { miss, sec }) {
  const p = activePerson();
  if (p) { recordLevel(p, lang, level, { score, miss, sec }); savePerson(p); return; }
  const all = load('progress', {}); (all[lang] ??= {})[level] = Math.max(all[lang][level] ?? 0, score); save('progress', all);
}
