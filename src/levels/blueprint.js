// Level 9: Ang Blueprint. Class, attribute, constructor, method, object.
import { calm } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, takeBack, putIn, drop, hideTokens, frameTokens, makeRobot } from './kit.js';

const code = lv => lv.d.code(lv.slot.map(v => v !== null));
const info = (lv, msg) => show({ title: t('blueprint.tryTitle'), msg, code: code(lv) });

function onSlot(lv, i) {
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, v === null ? t('blueprint.slot.' + i) : t('place.taken', { v: lv.d.parts[v] })); }
  if (lv.held !== i) return lv.bad({ title: t('ui.wrongTitle'), msg: t('blueprint.slot.' + i), code: code(lv) });
  putIn(lv, i); info(lv, t(lv.slot.every(v => v !== null) ? 'blueprint.full' : 'place.placed'));
}

export default {
  n: 9, data: 'blueprint', learnCount: 5,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.blueprint(words()); Object.assign(lv, { slot: [null, null, null, null], held: null, slots: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`blueprint.${lv.L.id}.${i}`) })));
    show({ title: t('blueprint.learnTitle', { name: lv.L.name }), msg: t('blueprint.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    lv.slot.forEach((_, i) => {
      const p = new Panel(1.5, .62, 240, (c, w, h) => {
        const v = lv.slot[i]; plate(c, w, h, '#1d5fa8', CREAM, 16); c.textAlign = 'center'; c.fillStyle = '#cfe6ff'; const role = t('blueprint.role.' + i); fit(c, role, sans, 36, w - 36); c.fillText(role, w / 2, 48);
        const s = v === null ? '?' : lv.d.parts[v]; c.fillStyle = '#ffffff'; fit(c, s, mono, 42, w - 36); c.fillText(s, w / 2, 104);
      });
      p.mesh.position.set((i - 1.5) * 1.62, 1.12, -3.5); lv.room.add(p.mesh); lv.slots[i] = p;
      target(p.mesh, 'slot-' + i, () => onSlot(lv, i), on => p.mesh.scale.setScalar(on ? 1.07 : 1));
    });
    startTokens(lv, { labels: lv.d.parts, order: [3, 0, 2, 1], pos: k => [(k - 1.5) * 1.55, 1.74, -3.3], size: [1.45, .4], onPick: v => info(lv, t('blueprint.held', { v: lv.d.parts[v] })) });
    info(lv, t('blueprint.goal'));
  },
  runTry(lv) {
    if (lv.slot.some(v => v === null)) { sfx.bad(); return info(lv, t('blueprint.notFull')); }
    lv.slots.forEach(p => { p.mesh.visible = false; }); lv.robot = makeRobot(lv, 0, '#1d8fd1', lv.d.out);
    lv.solved({ title: t('blueprint.okTitle'), msg: t('blueprint.ok'), code: code(lv), out: lv.d.out });
  },
  startFix(lv) { lv.robot.visible = false; hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('blueprint.fixIntro'), why: i => t(`blueprint.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame(lv, time) { frameTokens(lv, time); if (lv.robot && !calm) lv.robot.rotation.y = Math.sin(time / 500) * .35; }
};
