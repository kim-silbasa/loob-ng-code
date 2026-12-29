// Level 6: Ang Istante. Array at index na nagsisimula sa 0.
import * as THREE from 'three';
import { cube, mesh, mat } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, takeBack, putIn, drop, hideTokens, frameTokens } from './kit.js';

const X = i => (i - 1.5) * 1.55, COLORS = ['#ffb02e', '#ffe45c', '#9b6bff', '#8ddb6a'];
const idx = (lv, i) => lv.slot[i] === null ? '?' : String(lv.slot[i]);
const code = lv => [...lv.d.setup, ...lv.slot.map((_, i) => lv.d.line(idx(lv, i)))];
const info = (lv, msg) => show({ title: t('shelf.tryTitle'), msg, code: code(lv) });

function onSlot(lv, i) {
  const fruit = lv.d.items[lv.d.orders[i]];
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, v === null ? t('shelf.want', { fruit }) : t('place.taken', { v })); }
  putIn(lv, i); info(lv, t(lv.slot.every(v => v !== null) ? 'shelf.full' : 'place.placed'));
}

export default {
  n: 6, data: 'shelf', learnCount: 4,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.shelf(words()); Object.assign(lv, { slot: [null, null, null, null], held: null, slots: [], racks: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`shelf.${lv.L.id}.${i}`) })));
    show({ title: t('shelf.learnTitle', { name: lv.L.name }), msg: t('shelf.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    lv.d.orders.forEach((item, i) => {
      const g = new THREE.Group(); g.position.set(X(i), .72, -3.7); lv.room.add(g); lv.racks[i] = g;
      const body = cube(1.35, .6, .8, '#8a5426', 0, .3, 0, g); mesh(new THREE.SphereGeometry(.15, 18, 14), mat(COLORS[item]), 0, .73, .15, g);
      const p = new Panel(1.3, .56, 240, (c, w, h) => {
        plate(c, w, h, CREAM, lv.L.color, 16); c.textAlign = 'center'; const s = lv.d.at(idx(lv, i));
        c.fillStyle = '#a5301a'; fit(c, lv.d.items[item], sans, 40, w - 36); c.fillText(lv.d.items[item], w / 2, 42); c.fillStyle = INK; fit(c, s, mono, 42, w - 36); c.fillText(s, w / 2, 94);
      });
      p.mesh.position.set(0, .3, .42); g.add(p.mesh); lv.slots[i] = p;
      target(body, 'slot-' + i, () => onSlot(lv, i), on => { g.position.y = on ? .79 : .72; });
    });
    startTokens(lv, { labels: ['0', '1', '2', '3', '4'], order: [3, 1, 4, 0, 2], pos: k => [(k - 2) * 1.05, 1.8, -3.2], size: [.55, .4], onPick: v => info(lv, t('shelf.held', { v })) });
    info(lv, t('shelf.goal'));
  },
  runTry(lv) {
    if (lv.slot.some(v => v === null)) { sfx.bad(); return info(lv, t('shelf.notFull')); }
    const { out, bad, crash } = lv.d.run(lv.slot), hi = bad < 0 ? -1 : lv.d.setup.length + bad;
    if (bad >= 0) lv.bad({ title: t(crash ? 'shelf.crashTitle' : 'ui.wrongTitle'), msg: crash ? t('shelf.crash') : t('shelf.mixed', { want: lv.d.items[lv.d.orders[bad]], got: lv.d.items[lv.slot[bad]] }), code: code(lv), hi, out });
    else lv.solved({ title: t('ui.okTitle'), msg: t('shelf.ok'), code: code(lv), out });
  },
  startFix(lv) { lv.racks.forEach(g => { g.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('shelf.fixIntro'), why: i => t(`shelf.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame: frameTokens
};
