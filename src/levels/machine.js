// Level 7: Ang Makina. Functions (methods), parameters, return.
import * as THREE from 'three';
import { cube, mesh, mat } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, takeBack, putIn, drop, hideTokens, frameTokens } from './kit.js';

const name = (lv, i) => lv.slot[i] === null ? '?' : lv.d.names[lv.slot[i]];
const code = lv => [...lv.d.defs, ...lv.d.calls(name(lv, 0), name(lv, 1))];
const info = (lv, msg) => show({ title: t('machine.tryTitle'), msg, code: code(lv) });

function onSlot(lv, i) {
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, v === null ? t('machine.goal') : t('place.taken', { v: lv.d.names[v] })); }
  putIn(lv, i); info(lv, t(lv.slot.every(v => v !== null) ? 'machine.full' : 'place.placed'));
}

export default {
  n: 7, data: 'machine', learnCount: 4,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.machine(words()); Object.assign(lv, { slot: [null, null], held: null, slots: [], units: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`machine.${lv.L.id}.${i}`) })));
    show({ title: t('machine.learnTitle', { name: lv.L.name }), msg: t('machine.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    [0, 1].forEach(i => {
      const g = new THREE.Group(); g.position.set(i ? 1.25 : -1.25, .72, -3.7); lv.room.add(g); lv.units[i] = g;
      const body = cube(1.9, .72, .8, '#7f8c99', 0, .36, 0, g); cube(.3, .3, .5, INK, -1.02, .3, 0, g); cube(.3, .3, .5, INK, 1.02, .3, 0, g);
      mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff8a6b' }), .75, .78, .2, g);
      const p = new Panel(1.75, .62, 240, (c, w, h) => {
        plate(c, w, h, CREAM, lv.L.color, 16); c.textAlign = 'center'; const s = lv.d.calls(name(lv, 0), name(lv, 1))[i];
        c.fillStyle = INK; fit(c, s, mono, 44, w - 36); c.fillText(s, w / 2, 50); c.fillStyle = '#a5301a'; c.font = sans(34); c.fillText(t('machine.in', { v: i ? 'a' : '3' }), w / 2, 106);
      });
      p.mesh.position.set(0, .36, .42); g.add(p.mesh); lv.slots[i] = p;
      target(body, 'slot-' + i, () => onSlot(lv, i), on => { g.position.y = on ? .79 : .72; });
    });
    startTokens(lv, { labels: lv.d.names, order: [2, 0, 1], pos: k => [(k - 1) * 1.6, 1.78, -3.3], size: [1.4, .4], onPick: v => info(lv, t('machine.held', { v: lv.d.names[v] })) });
    info(lv, t('machine.goal'));
  },
  runTry(lv) {
    if (lv.slot.some(v => v === null)) { sfx.bad(); return info(lv, t('machine.notFull')); }
    const a = lv.d.apply(lv.slot[0], 3), b = lv.d.apply(lv.slot[1], a);
    if (b === 16) lv.solved({ title: t('ui.okTitle'), msg: t('machine.ok'), code: code(lv), out: String(b) });
    else lv.bad({ title: t('ui.wrongTitle'), msg: t('machine.wrong', { m1: name(lv, 0), a, m2: name(lv, 1), b }), code: code(lv), out: String(b) });
  },
  startFix(lv) { lv.units.forEach(g => { g.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('machine.fixIntro'), why: i => t(`machine.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame: frameTokens
};
