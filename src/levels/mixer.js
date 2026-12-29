// Level 3: Ang Panghalo. Operators at order of operations.
import * as THREE from 'three';
import { mesh, mat } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, takeBack, putIn, drop, hideTokens, frameTokens } from './kit.js';

const X = i => (i - 1.5) * 1.55, op = (lv, i) => lv.slot[i] === null ? '?' : lv.d.ops[lv.slot[i]];
const code = lv => lv.d.names.map((n, i) => lv.d.line(n, op(lv, i)));
const info = (lv, msg) => show({ title: t('mixer.tryTitle'), msg, code: code(lv) });

function onVat(lv, i) {
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, v === null ? t('mixer.goal.' + i) : t('place.taken', { v: lv.d.ops[v] })); }
  putIn(lv, i); info(lv, t(lv.slot.every(v => v !== null) ? 'mixer.full' : 'place.placed'));
}

export default {
  n: 3, data: 'mixer', learnCount: 5,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.mixer(words()); Object.assign(lv, { slot: [null, null, null, null], held: null, slots: [], vats: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`mixer.${lv.L.id}.${i}`) })));
    show({ title: t('mixer.learnTitle', { name: lv.L.name }), msg: t('mixer.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    lv.d.names.forEach((_, i) => {
      const g = new THREE.Group(); g.position.set(X(i), .72, -3.7); lv.room.add(g); lv.vats[i] = g;
      const pot = mesh(new THREE.CylinderGeometry(.66, .52, .74, 24), mat('#7f8c99'), 0, .38, 0, g);
      mesh(new THREE.CylinderGeometry(.58, .58, .04, 24), mat(['#ff8a6b', '#8fd3c4', '#ffc93c', '#c79bff'][i]), 0, .75, 0, g);
      const p = new Panel(1.3, .62, 240, (c, w, h) => {
        plate(c, w, h, CREAM, lv.L.color, 16); c.textAlign = 'center'; const s = `17 ${op(lv, i)} 5`;
        c.fillStyle = INK; c.font = mono(48); c.fillText(s, w / 2, 48); c.fillStyle = '#a5301a'; const goal = t('mixer.need', { n: lv.d.goals[i] }); fit(c, goal, sans, 34, w - 36); c.fillText(goal, w / 2, 106);
      });
      p.mesh.position.set(0, .38, .68); g.add(p.mesh); lv.slots[i] = p;
      target(pot, 'slot-' + i, () => onVat(lv, i), on => { g.position.y = on ? .79 : .72; });
    });
    startTokens(lv, { labels: lv.d.ops, order: [1, 3, 0, 2], pos: k => [X(k) * .88, 1.74, -3.3], size: [.7, .42], onPick: v => info(lv, t('mixer.held', { v: lv.d.ops[v] })) });
    info(lv, t('mixer.story'));
  },
  runTry(lv) {
    if (lv.slot.some(v => v === null)) { sfx.bad(); return info(lv, t('mixer.notFull')); }
    const got = lv.slot.map(v => lv.d.calc(v)), bad = got.findIndex((g, i) => g !== lv.d.goals[i]), out = got.join(' | ');
    if (bad >= 0) lv.bad({ title: t('ui.wrongTitle'), msg: t('mixer.goal.' + bad), code: code(lv), hi: bad, out });
    else lv.solved({ title: t('ui.okTitle'), msg: t('mixer.ok'), code: code(lv), out });
  },
  startFix(lv) { lv.vats.forEach(v => { v.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('mixer.fixIntro'), why: i => t(`mixer.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame: frameTokens
};
