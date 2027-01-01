// Tutorial ng controls: pumili (X), magpatuloy (R2), magpalit (D-pad), bumalik (O). Isang beses lang lalabas nang kusa.
import * as THREE from 'three';
import { scene, cube, mesh } from '../core/view.js';
import { Panel, INK, CREAM, GOLD, board, boardPanel, show, plate, fit, sans } from '../core/panel.js';
import { target, clearTargets } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { Byte } from '../core/byte.js';
import { t } from '../i18n/index.js';

const STEPS = ['x', 'run', 'swap', 'o'];
export function tutorial(room, { gaze, onDone }) {
  let step = 0, pick = 0;
  board.color = GOLD; scene.add(boardPanel.mesh); const byte = new Byte(room, [3.95, 3.35, -5.1]);
  cube(4, .16, 1, '#2a2f38', 0, .62, -3.7, room);
  const box = cube(.8, .8, .8, GOLD, 0, 1.1, -3.7, room), lamp = mesh(new THREE.SphereGeometry(.16, 18, 14), new THREE.MeshBasicMaterial({ color: '#7a1f12' }), 0, 1.7, -3.7, room);
  const button = (x, fill, label) => {
    const p = new Panel(1.15, .5, 220, (g, w, h) => { plate(g, w, h, fill, INK, 24); g.textAlign = 'center'; g.fillStyle = INK; fit(g, label, z => sans(z, 800), 46, w - 40); g.fillText(label, w / 2, h / 2 + 2); });
    p.mesh.position.set(x, 1.75, -2.6); p.mesh.rotation.y = x < 0 ? .9 : -.9; room.add(p.mesh); return p;
  };
  const next = button(3.3, GOLD, t('btn.next')), back = button(-3.3, CREAM, t('btn.back'));
  const words = ['tutorial.sleepy', 'tutorial.hungry', 'tutorial.ready'];
  const swap = new Panel(3, .6, 200, (g, w, h) => {
    plate(g, w, h, CREAM, pick === 2 ? '#2f8f4e' : '#b8402b', 22); g.textAlign = 'center'; g.fillStyle = INK; const s = t(words[pick]); fit(g, s, sans, 46, w - 170); g.fillText(s, w / 2, h / 2 + 2);
    g.font = sans(40, 800); g.fillStyle = '#b8402b'; g.fillText('◀', 44, h / 2); g.fillText('▶', w - 44, h / 2);
  });
  swap.mesh.position.set(0, 1.3, -3.2); swap.mesh.visible = false; room.add(swap.mesh);
  const grow = p => on => p.mesh.scale.setScalar(on ? 1.1 : 1);
  function draw() {
    const k = STEPS[step]; clearTargets(); show({ title: t('tutorial.title'), msg: t(`tutorial.${k}${gaze ? 'Gaze' : ''}`), code: [], page: `${step + 1}/${STEPS.length}`, out: t('tutorial.skip') });
    swap.mesh.visible = k === 'swap'; box.visible = lamp.visible = k !== 'swap';
    if (k === 'x') target(box, 'box', () => pass(), on => box.scale.setScalar(on ? 1.12 : 1));
    if (k === 'swap') target(swap.mesh, 'swap', () => turn(1), grow(swap), { repeat: true });
    target(next.mesh, 'run', run, grow(next)); target(back.mesh, 'back', leave, grow(back));
  }
  function pass() { step++; byte.react('win'); sfx.ok(); if (step === 1) lamp.material.color.set('#ffc93c'); if (step === 2) lamp.material.color.set('#8dff9a'); draw(); }
  function run() { if (STEPS[step] === 'run') pass(); else sfx.bad(); }
  function turn(d) { if (STEPS[step] !== 'swap') return; pick = (pick + d + 3) % 3; swap.redraw(); sfx.tap(); if (pick === 2) pass(); }
  function leave() { if (STEPS[step] === 'o') sfx.win(); else sfx.tap(); onDone(); } // O sa anumang hakbang: laktawan
  draw(); byte.say(t('byte.hello'));
  return { name: 'tutorial', get step() { return STEPS[step]; }, back: leave, run, cycle: turn, frame(time, dt) { byte.frame(time, dt); if (box.visible) box.rotation.y = time / 1400; }, dispose() { scene.remove(boardPanel.mesh); } };
}
