// Mga pirasong inuulit ng mga level: mga card sa "Ipakita" at mga value na kinukuha at inilalagay.
import * as THREE from 'three';
import { cube, cam, calm } from '../core/view.js';
import { Panel, INK, CREAM, GOLD, plate, fit, mono } from '../core/panel.js';
import { target, removeTargets, getHover } from '../core/targets.js';
import { sfx } from '../core/audio.js';

/** Mga card sa riles. items: [{ label, msg, code: [] }] */
export function learnRow(lv, items) {
  const row = lv.cards = new THREE.Group(), gap = items.length > 4 ? 1.3 : 1.55, w = gap - .2; lv.room.add(row);
  items.forEach((it, i) => {
    const g = new THREE.Group(); g.position.set((i - (items.length - 1) / 2) * gap, .72, -3.7); row.add(g);
    const body = cube(w, .8, .5, lv.L.color, 0, .42, 0, g);
    const p = new Panel(w - .1, .66, 240, (c, cw, ch) => { plate(c, cw, ch, CREAM, INK, 18); c.textAlign = 'center'; c.fillStyle = INK; fit(c, it.label, mono, 58, cw - 36); c.fillText(it.label, cw / 2, ch / 2 + 3); });
    p.mesh.position.set(0, .42, .26); g.add(p.mesh);
    lv.lessons[i] = () => lv.see(i, it.label, it.msg, it.code);
    target(body, 'learn-' + i, lv.lessons[i], on => { g.position.y = on ? .8 : .72; });
  });
}
export function hideLearnRow(lv) { lv.cards.visible = false; removeTargets(id => id.startsWith('learn-')); }

const P = new THREE.Vector3();
const drawToken = label => (c, w, h) => { plate(c, w, h, GOLD, '#2b1a00', 22); c.textAlign = 'center'; c.fillStyle = '#2b1a00'; fit(c, label, mono, 52, w - 40); c.fillText(label, w / 2, h / 2 + 3); };

/**
 * Mga lumulutang na value. Nasa lv.held ang hawak at nasa lv.slot ang nailagay na.
 * o: { labels, order, pos(k) => [x, y, z], size: [w, h], onPick(v), draw?(v), gone?(v), heldScale? }
 */
export function startTokens(lv, o) {
  lv.tok = { gone: v => lv.slot.includes(v), draw: v => drawToken(o.labels[v]), heldScale: .45, ...o, home: [] }; lv.held = null; lv.toks = [];
  o.order.forEach((v, k) => {
    const m = new Panel(...o.size, 240, lv.tok.draw(v)).mesh; lv.room.add(m); lv.toks[v] = m; lv.tok.home[v] = o.pos(k); putBack(lv, v);
    target(m, 'tok-' + v, () => { if (lv.held !== null) putBack(lv, lv.held); lv.held = v; sfx.tap(); o.onPick(v); }, on => m.scale.setScalar(on ? 1.1 : 1));
  });
}
const putBack = (lv, v) => lv.toks[v].position.set(...lv.tok.home[v]);
/** Kunin ulit ang laman ng slot. Ibinabalik ang value, o null kung wala. */
export function takeBack(lv, i) { if (lv.slot[i] === null) return null; lv.held = lv.slot[i]; lv.slot[i] = null; lv.slots[i].redraw(); return lv.held; }
/** Ilagay ang hawak sa slot; babalik sa puwesto ang dating laman. */
export function putIn(lv, i) { const old = lv.slot[i]; lv.slot[i] = lv.held; lv.held = null; if (old !== null) putBack(lv, old); lv.slots[i].redraw(); sfx.ok(); }
export function drop(lv) { if (lv.held === null) return false; putBack(lv, lv.held); lv.held = null; sfx.tap(); return true; }
export const hideTokens = lv => lv.toks.forEach(m => { m.visible = false; });

export function frameTokens(lv, time) {
  lv.toks?.forEach((o, v) => {
    if (lv.step !== 'try') { o.visible = false; return; }
    o.userData.off = lv.held === v;
    if (lv.held === v) { o.visible = true; P.set(.42, -.3, -1.5).applyQuaternion(cam.quaternion).add(cam.position); o.position.lerp(P, .3); o.quaternion.copy(cam.quaternion); o.scale.setScalar(lv.tok.heldScale); return; }
    o.visible = !lv.tok.gone(v); o.quaternion.identity(); if (o !== getHover()) o.scale.setScalar(1);
    if (!calm) o.position.y = lv.tok.home[v][1] + Math.sin(time / 600 + v) * .02;
  });
}

/** Robot para sa Chapter 2, may karatula sa dibdib. Ibinabalik ang Group. */
export function makeRobot(lv, x, color, label) {
  const g = new THREE.Group(); g.position.set(x, .72, -3.5); lv.room.add(g);
  cube(.62, .5, .36, color, 0, .4, 0, g); cube(.46, .32, .34, '#d9e2e8', 0, .86, 0, g); cube(.04, .16, .04, INK, 0, 1.1, 0, g); cube(.1, .08, .1, '#ff8a6b', 0, 1.2, 0, g);
  for (const s of [-1, 1]) { cube(.16, .16, .24, INK, s * .16, .08, 0, g); cube(.1, .36, .12, '#d9e2e8', s * .38, .42, 0, g); cube(.08, .1, .02, INK, s * .1, .88, .18, g); }
  const p = new Panel(.58, .24, 260, (c, w, h) => { plate(c, w, h, CREAM, null, 12); c.textAlign = 'center'; c.fillStyle = INK; fit(c, label, mono, 40, w - 24); c.fillText(label, w / 2, h / 2 + 2); });
  p.mesh.position.set(0, .42, .19); g.add(p.mesh); return g;
}
