// Ending: lalabas kapag natapos ang lahat ng 11 level sa isang language.
import * as THREE from 'three';
import { scene, cube, mesh, calm } from '../core/view.js';
import { Panel, INK, GOLD, board, boardPanel, show, plate, fit, sans } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { Byte } from '../core/byte.js';
import { makeRobot } from '../levels/kit.js';
import { TOTAL } from '../levels/index.js';
import { getScore } from '../storage.js';
import { t } from '../i18n/index.js';

export function ending(room, L, { onDone }) {
  const scores = Array.from({ length: TOTAL }, (_, i) => getScore(L.id, i + 1)), avg = Math.round(scores.reduce((a, b) => a + b) / TOTAL);
  board.color = L.color; scene.add(boardPanel.mesh);
  show({ title: t('ending.title', { name: L.name }), msg: t('ending.msg', { total: TOTAL }), code: [t('ending.score', { avg }), t('ending.perfect', { n: scores.filter(s => s === 100).length, total: TOTAL })], out: t('ending.next') });
  cube(7, .16, 1.15, '#2a2f38', 0, .62, -3.7, room); cube(7.1, .3, .08, L.color, 0, .6, -3.08, room);
  const robots = ['Robot', 'Dancer', 'Guard', 'Chef'].map((n, i) => makeRobot({ room }, (i - 1.5) * 1.3, ['#7f8c99', '#ff8a6b', '#5aa9e6', '#8ddb6a'][i], n));
  const byte = new Byte(room, [3.95, 3.35, -5.1]); byte.react('win');
  const bits = calm ? [] : Array.from({ length: 50 }, (_, i) => mesh(new THREE.BoxGeometry(.09, .09, .02), new THREE.MeshBasicMaterial({ color: ['#ffc93c', '#e4572e', '#8fd3c4', '#fff6df'][i % 4] }), (Math.random() - .5) * 8, Math.random() * 6, -4.5 - Math.random(), room));
  const b = new Panel(1.3, .5, 220, (g, w, h) => { plate(g, w, h, GOLD, INK, 24); g.textAlign = 'center'; g.fillStyle = INK; fit(g, t('btn.next'), z => sans(z, 800), 46, w - 40); g.fillText(t('btn.next'), w / 2, h / 2 + 2); });
  b.mesh.position.set(0, .5, -2.9); b.mesh.rotation.x = -.35; room.add(b.mesh); target(b.mesh, 'run', onDone, on => b.mesh.scale.setScalar(on ? 1.1 : 1)); sfx.win();
  return { name: 'ending', back: onDone, run: onDone, cycle() {}, frame(time, dt) {
    byte.frame(time, dt); if (calm) return;
    robots.forEach((r, i) => { r.position.y = .72 + Math.abs(Math.sin(time / 200 + i)) * .15; r.rotation.y = Math.sin(time / 300 + i) * .5; });
    for (const m of bits) { m.position.y -= dt * 1.1; m.rotation.x += dt * 4; m.rotation.y += dt * 2; if (m.position.y < 0) m.position.y = 6; }
  }, dispose() { scene.remove(boardPanel.mesh); } };
}
