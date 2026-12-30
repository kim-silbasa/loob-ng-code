// Glossary: 24 na salita, tatlong hanay, at ang kahulugan ay nasa malaking screen.
import { scene } from '../core/view.js';
import { Panel, INK, CREAM, GOLD, board, boardPanel, show, plate, fit, sans } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { TERMS } from '../data/glossary.js';
import { t } from '../i18n/index.js';

const R = 4.4, COLS = 8, COLORS = ['#e4572e', '#ffc93c', '#5aa9e6'];
export function glossary(room, { onBack }) {
  const put = (p, a, y) => { p.mesh.position.set(Math.sin(a) * R, y, -Math.cos(a) * R); p.mesh.rotation.y = -a; room.add(p.mesh); return p; };
  let open = -1; board.color = GOLD; scene.add(boardPanel.mesh); show({ title: t('glossary.title'), msg: t('glossary.intro'), code: [] });
  const cards = TERMS.map(([key, level], i) => {
    const name = t('term.' + key), color = COLORS[Math.floor(i / COLS)];
    const p = put(new Panel(1.04, .42, 240, (g, w, h) => { plate(g, w, h, i === open ? GOLD : CREAM, color, 18); g.textAlign = 'center'; g.fillStyle = INK; fit(g, name, sans, 40, w - 34); g.fillText(name, w / 2, h / 2 + 2); }), (i % COLS - (COLS - 1) / 2) * .25, 1.78 - Math.floor(i / COLS) * .5);
    target(p.mesh, 'term-' + key, () => {
      const old = open; open = i; cards[old]?.redraw(); p.redraw(); sfx.tap();
      show({ title: name, msg: t(`term.${key}.is`), code: [], out: level ? t('glossary.where', { n: level, name: t('level.' + level) }) : t('glossary.extra') });
    }, on => p.mesh.scale.setScalar(on ? 1.08 : 1));
    return p;
  });
  const b = put(new Panel(1.2, .5, 220, (g, w, h) => { plate(g, w, h, GOLD, INK, 24); g.textAlign = 'center'; g.fillStyle = '#2b1a00'; fit(g, t('btn.back'), s => sans(s, 800), 46, w - 40); g.fillText(t('btn.back'), w / 2, h / 2 + 2); }), 0, .25);
  target(b.mesh, 'back', onBack, on => b.mesh.scale.setScalar(on ? 1.1 : 1));
  return { name: 'glossary', back: onBack, run() {}, cycle() {}, frame() {}, dispose() { scene.remove(boardPanel.mesh); } };
}
