// Si Byte, ang robot na gabay: natutuwa, nasasaktan, at nagbibiro.
import * as THREE from 'three';
import { cube, mesh, calm } from './view.js';
import { Panel, INK, CREAM, GOLD, plate, wrap, sans } from './panel.js';
import { t } from '../i18n/index.js';

const LINES = { bad: 4, win: 4, joke: 4 }, SHOW = 5; // segundo ng pagpapakita ng sinabi
export class Byte {
  constructor(room, [x, y, z], scale = .8) {
    const g = this.g = new THREE.Group(); this.y = y; g.position.set(x, y, z); g.rotation.y = this.face = Math.atan2(-x, -z); g.scale.setScalar(scale); room.add(g);
    this.body = cube(.62, .5, .36, GOLD, 0, .4, 0, g); cube(.5, .36, .36, '#d9e2e8', 0, .88, 0, g); cube(.42, .22, .02, INK, 0, .88, .19, g);
    cube(.04, .16, .04, INK, 0, 1.14, 0, g); this.bulb = mesh(new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshBasicMaterial({ color: '#8dff9a' }), 0, 1.26, 0, g);
    this.eyes = [-1, 1].map(s => mesh(new THREE.BoxGeometry(.08, .1, .02), new THREE.MeshBasicMaterial({ color: '#8dff9a' }), s * .1, .89, .21, g));
    this.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .38, .58, 0); g.add(a); cube(.1, .36, .12, '#d9e2e8', 0, -.14, 0, a); return a; });
    for (const s of [-1, 1]) cube(.16, .16, .24, INK, s * .16, .08, 0, g);
    this.text = ''; this.left = 0; this.act = 0; this.mood = 'joke'; this.last = {};
    this.bubble = new Panel(2, .72, 200, (c, w, h) => {
      plate(c, w, h, CREAM, INK, 26); c.textAlign = 'center'; c.fillStyle = INK; let k = 44, lines;
      do { c.font = sans(--k); lines = wrap(c, this.text, w - 50); } while (lines.length * k * 1.2 > h - 28 && k > 20);
      lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * k * 1.2));
    });
    this.bubble.mesh.position.set(0, 1.85, 0); this.bubble.mesh.visible = false; g.add(this.bubble.mesh);
  }
  say(text) { this.text = text; this.left = SHOW; this.bubble.redraw(); this.bubble.mesh.visible = true; }
  /** mood: bad, win, o joke. Hindi inuulit agad ang huling sinabi. */
  react(mood) {
    const n = LINES[mood]; let i = Math.floor(Math.random() * n); if (i === this.last[mood]) i = (i + 1) % n;
    this.last[mood] = i; this.mood = mood; this.act = 1.6; this.say(t(`byte.${mood}.${i}`));
    const color = mood === 'bad' ? '#ff6b57' : '#8dff9a'; for (const m of [this.bulb, ...this.eyes]) m.material.color.set(color);
  }
  frame(time, dt) {
    this.act = Math.max(0, this.act - dt); if (this.left > 0 && (this.left -= dt) <= 0) this.bubble.mesh.visible = false;
    if (this.act === 0) for (const m of [this.bulb, ...this.eyes]) m.material.color.set('#8dff9a');
    if (calm) return;
    const happy = this.act > 0 && this.mood !== 'bad', hurt = this.act > 0 && this.mood === 'bad';
    this.g.position.y = this.y + (happy ? Math.abs(Math.sin(time / 110)) * .16 : Math.sin(time / 700) * .03);
    this.g.rotation.z = hurt ? Math.sin(time / 35) * .08 : 0;
    this.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (happy ? 2.6 + Math.sin(time / 90) * .3 : hurt ? .9 : .12); });
    const blink = time % 3600 < 130 ? .15 : 1; this.eyes.forEach(e => { e.scale.y = blink; });
  }
}
