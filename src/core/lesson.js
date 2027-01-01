// Mga pahina ng isang card: ano ito -> bawat bahagi -> ikaw ang bahala sa pangalan (kung may pinapangalanan).
// Ginagamit ng mga level at ng glossary, kaya iisa lang ang turo.
import { LESSONS, cardCode, versions } from '../data/lessons.js';
import { t, words } from '../i18n/index.js';

/** L: language. data: 'boxes' atbp. d: laman ng level. i: pang-ilang card. */
export function cardPages(L, data, d, i) {
  const title = d.learn ? d.learn[i].label : d.names[i], code = cardCode(d, i), { parts, also } = LESSONS[L.id][data](words(), d)[i];
  const rows = parts.map(([tok, kind, role, type]) => ({ tok, kind, text: t('part.' + role, { type }) }));
  const pages = [
    { title, msg: t(`${data}.${L.id}.${i}`), code: [t('ui.example'), ...code] },
    { title: t('ui.parts', { card: title }), msg: '', code, parts, rows, say: rows.map(r => `${r.tok}: ${r.text}`).join('. '), legend: L.name }
  ];
  if (also) {
    const odd = also.to.reduce((a, b) => t('also.or', { a, b }));
    pages.push({ title: t('ui.yourName'), msg: t('also.' + also.kind, { good: also.from, odd, what: also.what ? t('what.' + also.what) : '' }), code: versions(also, code).flat(), parts: [also.from, ...also.to].map(n => [n, 'n']), out: t('also.rule') });
  }
  return pages;
}
