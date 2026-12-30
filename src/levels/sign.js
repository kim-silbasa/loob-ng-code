// Level 1: Ang Karatula. Print, text, comments, input, at pagkakasunod ng code.
import * as THREE from 'three';
import { mesh } from '../core/view.js';
import { Panel, INK, CREAM, GOLD, plate, wrap, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, takeBack, putIn, drop, hideTokens, frameTokens } from './kit.js';

const Y = k => 1.68 - k * .45;
const code = lv => [...lv.d.setup, ...lv.slot.map((v, i) => v === null ? `${i + 1}. ...` : lv.d.lines[v])];
const info = (lv, msg) => show({ title: t('sign.tryTitle'), msg, code: code(lv) });

function onSlot(lv, i) {
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, t(v === null ? 'sign.pick' : 'sign.taken')); }
  putIn(lv, i); info(lv, t(lv.slot.every(v => v !== null) ? 'sign.full' : 'place.placed'));
}
/* lumalabas ang karatulang may ilaw kapag tama na ang code */
function lightSign(lv, text) {
  const g = lv.sign = new THREE.Group(); g.position.set(0, 1.3, -3.2); lv.room.add(g);
  const p = new Panel(3.7, 1, 200, (c, w, h) => { plate(c, w, h, INK, GOLD, 26); c.textAlign = 'center'; c.fillStyle = GOLD; c.font = sans(44, 800); const ls = text.split('\n').flatMap(s => wrap(c, s, w - 60)); ls.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (ls.length - 1) / 2) * 58)); });
  g.add(p.mesh);
  for (let i = 0; i < 9; i++) for (const y of [-.56, .56]) mesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff8a6b' : '#fff0b0' }), (i - 4) * .44, y, .02, g);
}

export default {
  n: 1, data: 'sign', learnCount: 4,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.sign(words()); Object.assign(lv, { slot: [null, null, null], held: null, slots: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`sign.${lv.L.id}.${i}`) })));
    show({ title: t('sign.learnTitle', { name: lv.L.name }), msg: t('sign.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    lv.slot.forEach((_, i) => {
      const p = new Panel(2.5, .4, 240, (c, w, h) => {
        const v = lv.slot[i], s = v === null ? `${i + 1}. ${t('place.empty')}` : lv.d.lines[v]; plate(c, w, h, CREAM, lv.L.color, 18);
        c.fillStyle = v === null ? '#6b6049' : INK; fit(c, s, mono, 34, w - 44); c.fillText(s, 24, h / 2 + 2);
      });
      p.mesh.position.set(1.32, Y(i), -3); lv.room.add(p.mesh); lv.slots[i] = p;
      target(p.mesh, 'slot-' + i, () => onSlot(lv, i), on => p.mesh.scale.setScalar(on ? 1.05 : 1));
    });
    startTokens(lv, { labels: lv.d.lines, order: [2, 0, 1], pos: k => [-1.32, Y(k), -3], size: [2.5, .4], heldScale: .28, onPick: () => info(lv, t('sign.held')) });
    info(lv, t('sign.goal'));
  },
  runTry(lv) {
    if (lv.slot.some(v => v === null)) { sfx.bad(); return info(lv, t('sign.notFull')); }
    const r = lv.d.run(lv.slot);
    if (r.why) return lv.bad({ title: t('ui.wrongTitle'), msg: t('sign.wrong.' + r.why), code: code(lv), out: r.out });
    lv.slots.forEach(p => { p.mesh.visible = false; }); hideTokens(lv); lightSign(lv, r.out.replace(' | ', '\n'));
    lv.solved({ title: t('sign.okTitle'), msg: t('sign.ok'), code: code(lv), out: r.out });
  },
  startFix(lv) { lv.sign.visible = false; },
  fix: lv => ({ ...lv.d.fix, intro: t('sign.fixIntro'), why: i => t(`sign.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame: frameTokens
};
