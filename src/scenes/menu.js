import { Panel, INK, CREAM, GOLD, plate, fit, sans } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { levelFor, isLocked } from '../levels/index.js';
import { getScore } from '../storage.js';
import { t } from '../i18n/index.js';

const R = 4.6;
export function menu(room, L, { onLevel, onBack }) {
  const put = (p, a, y) => { p.mesh.position.set(Math.sin(a) * R, y, -Math.cos(a) * R); p.mesh.rotation.y = -a; room.add(p.mesh); return p; };
  const label = (text, y, size, color) => put(new Panel(4.6, .42, 200, (g, w, h) => { g.textAlign = 'center'; g.fillStyle = color; fit(g, text, s => sans(s, 800), size, w - 20); g.fillText(text, w / 2, h / 2); }), 0, y);
  label(t('menu.title', { name: L.name }), 4, 62, L.color);
  label(t('menu.ch1'), 3.5, 44, CREAM); label(t('menu.ch2'), 1.52, 44, CREAM);
  const card = (n, a, y) => {
    const def = levelFor(L, n), locked = !!def && isLocked(L, n), open = !!def && !locked, score = getScore(L.id, n);
    const p = put(new Panel(1.5, .74, 220, (g, w, h) => {
      plate(g, w, h, open ? CREAM : '#0a3331', open ? L.color : '#2f6663', 20); g.textAlign = 'center';
      const title = `${n}. ${t('level.' + n)}`; g.fillStyle = open ? INK : '#a9c9c3'; fit(g, title, s => sans(s, 800), 42, w - 40); g.fillText(title, w / 2, 58);
      g.fillStyle = open ? '#a5301a' : '#a9c9c3'; const note = locked ? t('menu.locked', { n: n - 1 }) : !open ? t('menu.soon') : score ? t('menu.score', { score }) : t('menu.play'); fit(g, note, sans, 31, w - 40); g.fillText(note, w / 2, 112);
    }), a, y);
    target(p.mesh, 'level-' + n, () => open ? onLevel(def) : sfx.bad(), on => p.mesh.scale.setScalar(on ? 1.08 : 1));
  };
  for (let i = 0; i < 8; i++) card(i + 1, (i % 4 - 1.5) * .35, i < 4 ? 2.95 : 2.1);
  for (let i = 0; i < 3; i++) card(i + 9, (i - 1) * .35, .98);
  const b = put(new Panel(1.2, .5, 220, (g, w, h) => { plate(g, w, h, GOLD, INK, 24); g.textAlign = 'center'; g.fillStyle = '#2b1a00'; fit(g, t('btn.back'), s => sans(s, 800), 46, w - 40); g.fillText(t('btn.back'), w / 2, h / 2 + 2); }), -.85, .98);
  target(b.mesh, 'back', onBack, on => b.mesh.scale.setScalar(on ? 1.1 : 1));
  return { name: 'menu', back: onBack, run() {}, cycle() {}, frame() {}, dispose() {} };
}
