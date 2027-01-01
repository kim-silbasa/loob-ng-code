// Mga pahina ng testing: pagsali, pre-test at post-test, at pahina ng researcher.
import { QUIZ } from '../data/quiz.js';
import { study, activePerson, savePerson, closePerson, wipeStudy, hasProgress, resetGame } from '../storage.js';
import { CODE_OK, LEVEL_COUNT, UNKNOWN, levelsDone, newCode, newPerson, newTest, scoreTest, shuffle, toCSV } from './records.js';
import { getLang, t } from '../i18n/index.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });
const page = $('study');
function open(...kids) { $('start').hidden = true; page.hidden = false; page.firstElementChild.replaceChildren(...kids); page.scrollTop = 0; page.querySelector('h1, h2')?.focus(); }
function close() { page.hidden = true; $('start').hidden = false; refreshStudy(); }
const heading = text => el('h2', { textContent: text, tabIndex: -1 });
/** Kailangang pindutin nang dalawang beses: para sa mga hindi na mababawi. */
function twice(text, warning, run, className) { let armed = false; const b = button(text, () => { if (armed) return run(); armed = true; b.textContent = warning; }, className); return b; }
const saveNote = () => study.ok ? '' : el('p', { className: 'warn', textContent: t('study.saveFail') });

/* ===== bahagi ng testing sa start menu ===== */
export function refreshStudy() {
  const p = activePerson(), box = $('testing'), ready = !p || !!p.pre?.end;
  $('vr').hidden = $('play').hidden = !ready;
  if (!p) return box.replaceChildren(button(t('study.join'), join, 'txt'), button(t('study.researcher'), researcher, 'txt'), hasProgress() ? twice(t('start.reset'), t('start.resetSure'), restart, 'txt') : '');
  const done = levelsDone(p), status = !p.pre?.end ? t('study.needPre') : p.post?.end ? t('study.allDone') : t('study.levels', { n: done, total: LEVEL_COUNT });
  const test = k => () => runTest(k);
  let next = '';
  if (!p.pre?.end) next = button(t(p.pre ? 'study.continuePre' : 'study.startPre'), test('pre'));
  else if (!p.post?.end) next = p.post || done >= LEVEL_COUNT ? button(t(p.post ? 'study.continuePost' : 'study.startPost'), test('post')) : twice(t('study.startPost'), t('study.early', { n: done, total: LEVEL_COUNT }), test('post'), 'alt');
  box.replaceChildren(el('p', { className: 'who', textContent: `${t('study.person', { code: p.code })} ${status}` }), saveNote(), next, twice(t('study.switch'), t('study.switchSure', { code: p.code }), () => { closePerson(); refreshStudy(); }, 'txt'));
}

function restart() { const ok = resetGame(); refreshStudy(); $('testing').append(el('p', { className: 'who', role: 'status', textContent: t(ok ? 'start.resetDone' : 'study.saveFail') })); }

function join() {
  const people = study.all.people, input = el('input', { id: 'code', value: newCode(people), maxLength: 12, autocomplete: 'off', spellcheck: false }), agree = el('input', { type: 'checkbox', id: 'agree' }), err = el('p', { className: 'warn', role: 'alert' });
  const go = () => {
    const code = input.value.trim().toUpperCase();
    if (!CODE_OK.test(code)) { err.textContent = t('study.badCode'); return; }
    if (!agree.checked) { err.textContent = t('study.mustAgree'); return; }
    const old = study.all.people[code]; savePerson(old ?? newPerson(code)); close();
  };
  open(heading(t('study.joinTitle')), el('p', { textContent: t('study.joinInfo') }), el('label', { htmlFor: 'code', textContent: t('study.code') }), input, el('p', { className: 'small', textContent: t('study.codeHelp') }),
    el('label', { className: 'check' }, agree, el('span', { textContent: t('study.agree') })), err, el('div', { className: 'row' }, button(t('study.go'), go), button(t('btn.back'), close, 'txt')));
}

/* ===== pre-test at post-test ===== */
function runTest(kind) {
  const p = activePerson(), test = p[kind] ??= newTest(); test.lang ??= getLang(); savePerson(p);
  const q = QUIZ.find(x => x.id === test.order.find(id => !(id in test.answers)));
  if (!q) return finishTest(p, kind);
  const n = Object.keys(test.answers).length + 1, shown = performance.now(); let chosen = null;
  const label = c => c.startsWith('@') ? t(c.slice(1)) : c;
  const next = button(t(n === QUIZ.length ? 'study.finish' : 'btn.next'), () => {
    if (chosen === null) return;
    next.disabled = true; test.answers[q.id] = chosen; test.sec += Math.min(600, (performance.now() - shown) / 1000); savePerson(p); runTest(kind);
  }); next.disabled = true;
  const options = [...shuffle(q.choices.map((_, i) => i)), UNKNOWN].map(i => {
    const c = i === UNKNOWN ? t('quiz.unknown') : label(q.choices[i]), isCode = i !== UNKNOWN && !q.choices[i].startsWith('@');
    const b = button(c, () => { chosen = i; next.disabled = false; options.forEach(o => o.setAttribute('aria-pressed', o === b)); }, 'choice' + (isCode ? ' code' : '') + (i === UNKNOWN ? ' unknown' : ''));
    b.dataset.i = i; b.setAttribute('aria-pressed', false); return b;
  });
  open(el('p', { className: 'small', textContent: `${t('study.' + kind)} · ${t('study.count', { n, total: QUIZ.length })}` }), el('progress', { max: QUIZ.length, value: n - 1 }), saveNote(), heading(t('quiz.' + q.id)),
    q.code ? el('pre', { textContent: q.code.join('\n') }) : '', el('div', { className: 'choices' }, ...options), el('div', { className: 'row' }, next, button(t('study.pause'), close, 'txt')));
}
function finishTest(p, kind) {
  p[kind].end ??= new Date().toISOString(); savePerson(p);
  const post = kind === 'post', score = scoreTest(p[kind]);
  open(heading(t(post ? 'study.postDone' : 'study.preDone')), post ? el('p', { textContent: t('study.compare', { pre: scoreTest(p.pre), post: score, total: QUIZ.length }) }) : '', el('p', { textContent: t(post ? 'study.thanks' : 'study.nowPlay') }), saveNote(), el('div', { className: 'row' }, button(t('study.ok'), close)));
}

/* ===== pahina ng researcher ===== */
const csvFile = () => { const d = new Date(), pad = n => String(n).padStart(2, '0'); return new File(['\ufeff' + toCSV(Object.values(study.all.people))], `inside-the-code-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.csv`, { type: 'text/csv' }); };
function download() { const f = csvFile(), url = URL.createObjectURL(f); el('a', { href: url, download: f.name }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); }
function researcher() {
  const people = Object.values(study.all.people), none = !people.length, score = x => scoreTest(x) ?? (x ? '...' : '-');
  const row = (tag, cells) => el('tr', {}, ...cells.map(c => el(tag, { textContent: c })));
  const canShare = (() => { try { return navigator.canShare?.({ files: [csvFile()] }); } catch { return false; } })();
  open(heading(t('study.researcher')), el('p', { textContent: t(none ? 'study.noData' : 'study.dataInfo', { n: people.length }) }),
    none ? '' : el('div', { className: 'scroll' }, el('table', {}, el('thead', {}, row('th', [t('study.code'), t('study.pre'), t('study.levelsCol'), t('study.post')])), el('tbody', {}, ...people.map(p => row('td', [p.code, score(p.pre), `${levelsDone(p)}/${LEVEL_COUNT}`, score(p.post)]))))),
    none ? '' : el('p', { className: 'warn', textContent: t('study.exportDaily') }),
    el('div', { className: 'row' }, ...(none ? [] : [button(t('study.download'), download), ...(canShare ? [button(t('study.share'), () => navigator.share({ files: [csvFile()] }).catch(() => {}), 'alt')] : [])]), button(t('btn.back'), close, 'txt')),
    none ? '' : twice(t('study.wipe'), t('study.wipeSure', { n: people.length }), () => { wipeStudy(); researcher(); }, 'txt danger'));
}
