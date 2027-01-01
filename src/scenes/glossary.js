// Glossary: pumili ng language, tapos 24 na salita na may kahulugan, halimbawang code, at paliwanag ng bawat bahagi.
import { scene } from '../core/view.js';
import { Panel, INK, CREAM, GOLD, board, boardPanel, show, plate, fit, sans, mono } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { cardPages } from '../core/lesson.js';
import { LANGS } from '../data/index.js';
import { TERMS, cardsOf } from '../data/glossary.js';
import { t, words, setCodeLang } from '../i18n/index.js';

const R = 4.4, COLS = 8, COLORS = ['#e4572e', '#ffc93c', '#5aa9e6'];
const put = (room, p, a, y) => { p.mesh.position.set(Math.sin(a) * R, y, -Math.cos(a) * R); p.mesh.rotation.y = -a; room.add(p.mesh); return p; };
function button(room, id, a, label, press) {
  const p = put(room, new Panel(1.2, .44, 220, (g, w, h) => { plate(g, w, h, GOLD, INK, 24); g.textAlign = 'center'; g.fillStyle = '#2b1a00'; fit(g, label, s => sans(s, 800), 44, w - 40); g.fillText(label, w / 2, h / 2 + 2); }), a, .27);
  target(p.mesh, id, press, on => p.mesh.scale.setScalar(on ? 1.1 : 1));
}
const open = msg => { board.color = GOLD; scene.add(boardPanel.mesh); show(msg); };

export function glossaryLang(room, { onPick, onBack }) {
  open({ title: t('glossary.title'), msg: t('glossary.choose'), code: [] });
  Object.values(LANGS).forEach((L, i) => {
    const p = put(room, new Panel(1.7, .95, 220, (g, w, h) => {
      plate(g, w, h, INK, L.color, 24); g.textAlign = 'center'; g.fillStyle = L.color; fit(g, L.name, s => sans(s, 800), 66, w - 50); g.fillText(L.name, w / 2, 76);
      g.fillStyle = '#9fe8d6'; fit(g, L.sample, mono, 34, w - 50); g.fillText(L.sample, w / 2, 148);
    }), (i - 1) * .44, 1.35);
    target(p.mesh, 'lang-' + L.id, () => onPick(L), on => p.mesh.scale.setScalar(on ? 1.08 : 1));
  });
  button(room, 'back', 0, t('btn.back'), onBack);
  return { name: 'glossary-lang', back: onBack, run() {}, cycle() {}, frame() {}, dispose() { scene.remove(boardPanel.mesh); } };
}

/** Lahat ng pahina ng isang salita: kahulugan na may halimbawa, tapos bawat card na nagtuturo nito. */
export function termPages(L, term) {
  const [key, level] = term, w = words(), cards = cardsOf(term, L.id).flatMap(([data, i]) => cardPages(L, data, L[data](w), i));
  const where = level ? t('glossary.where', { n: level, name: t('level.' + level) }) : t('glossary.extra'), name = t('term.' + key), full = (f, i) => [...(f.before ?? []), f.options[i], ...f.rest];
  let sample = cards[0]?.code ?? [], more = cards;
  if (key === 'bug' || key === 'syntax') {
    const f = key === 'bug' ? L.factory(w).rounds[0] : L.sign(w).fix, i = key === 'bug' ? 0 : 1, hi = f.before?.length ?? 0;
    more = [
      { title: t('glossary.wrong'), msg: t(key === 'bug' ? 'factory.why.0.0' : 'sign.fix.1'), code: full(f, i), hi, out: f.results[i], bad: true },
      { title: t('glossary.right'), msg: t('glossary.rightMsg'), code: full(f, f.correct), hi, out: f.results[f.correct] }
    ];
  } else if (key === 'abstraction') sample = [t('ui.example'), L.blueprint(w).code([1, 1, 1, 1]).at(-1)];
  return [{ title: name, msg: t(`term.${key}.is`) + (key === 'abstraction' ? ' ' + t('glossary.hidden', { call: sample[1] }) : ''), code: sample, out: where }, ...more];
}

export function glossary(room, L, { onBack }) {
  setCodeLang(L.id); open({ title: t('glossary.of', { name: L.name }), msg: t('glossary.intro'), code: [] });
  let now = -1, page = 0, pages = [];
  const cards = TERMS.map(([key], i) => {
    const name = t('term.' + key), color = COLORS[Math.floor(i / COLS)];
    const p = put(room, new Panel(1.04, .42, 240, (g, w, h) => { plate(g, w, h, i === now ? GOLD : CREAM, color, 18); g.textAlign = 'center'; g.fillStyle = INK; fit(g, name, sans, 40, w - 34); g.fillText(name, w / 2, h / 2 + 2); }), (i % COLS - (COLS - 1) / 2) * .25, 1.78 - Math.floor(i / COLS) * .5);
    target(p.mesh, 'term-' + key, () => (i === now ? turn((page + 1) % pages.length) : pick(i)), on => p.mesh.scale.setScalar(on ? 1.08 : 1));
    return p;
  });
  function turn(n) { page = n; sfx.tap(); show({ page: `${page + 1}/${pages.length}`, ...pages[page] }); }
  function pick(i, last) { const old = now; now = i; cards[old]?.redraw(); cards[i].redraw(); pages = termPages(L, TERMS[i]); turn(last ? pages.length - 1 : 0); }
  const N = TERMS.length, next = () => (now >= 0 && page < pages.length - 1 ? turn(page + 1) : pick((now + 1) % N)), prev = () => (page > 0 ? turn(page - 1) : pick((Math.max(now, 0) + N - 1) % N, true));
  button(room, 'prev', -.3, t('btn.prev'), prev); button(room, 'back', 0, t('btn.back'), onBack); button(room, 'run', .3, t('btn.next'), next);
  return { name: 'glossary', get step() { return TERMS[now]?.[0]; }, back: onBack, run: next, cycle: d => (d > 0 ? next() : prev()), frame() {}, dispose() { setCodeLang(''); scene.remove(boardPanel.mesh); } };
}
