// Level 11: Pamilya ng Robot. Inheritance, overriding, polymorphism.
import { calm } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, takeBack, putIn, drop, hideTokens, frameTokens, makeRobot } from './kit.js';

const X = i => (i - 1) * 2, said = (lv, i) => lv.slot[i] === null ? null : lv.d.answers[lv.slot[i]];
const info = (lv, msg) => show({ title: t('family.tryTitle'), msg, code: lv.d.code });

function onSlot(lv, i) {
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, v === null ? t('family.ask', { who: lv.d.classes[i] }) : t('place.taken', { v: lv.d.answers[v] })); }
  putIn(lv, i); info(lv, t(lv.slot.every(v => v !== null) ? 'family.full' : 'place.placed'));
}

export default {
  n: 11, data: 'family', learnCount: 4,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.family(words()); Object.assign(lv, { slot: [null, null, null], held: null, slots: [], robots: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`family.${lv.L.id}.${i}`) })));
    show({ title: t('family.learnTitle', { name: lv.L.name }), msg: t('family.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    lv.d.classes.forEach((who, i) => {
      const p = new Panel(1.75, .62, 240, (c, w, h) => {
        plate(c, w, h, CREAM, lv.L.color, 16); c.textAlign = 'center'; const s = lv.d.call?.(who) ?? `new ${who}().act()`; c.fillStyle = INK; fit(c, s, mono, 42, w - 36); c.fillText(s, w / 2, 48);
        const a = said(lv, i); c.fillStyle = a ? '#a5301a' : '#6b6049'; c.font = a ? sans(42) : sans(32, 400); c.fillText(a ?? t('place.empty'), w / 2, 104);
      });
      p.mesh.position.set(X(i) * .95, 1.12, -3.5); lv.room.add(p.mesh); lv.slots[i] = p;
      target(p.mesh, 'slot-' + i, () => onSlot(lv, i), on => p.mesh.scale.setScalar(on ? 1.06 : 1));
    });
    startTokens(lv, { labels: lv.d.answers, order: [3, 0, 2, 1], pos: k => [(k - 1.5) * 1.35, 1.74, -3.3], size: [1.15, .4], onPick: v => info(lv, t('family.held', { v: lv.d.answers[v] })) });
    info(lv, t('family.goal'));
  },
  runTry(lv) {
    if (lv.slot.some(v => v === null)) { sfx.bad(); return info(lv, t('family.notFull')); }
    const wrong = lv.slot.findIndex((_, i) => said(lv, i) !== lv.d.says[i]);
    if (wrong >= 0) return lv.bad({ title: t('ui.wrongTitle'), msg: t('family.wrong.' + wrong), code: lv.d.code, hi: lv.d.hi[wrong] });
    lv.slots.forEach(p => { p.mesh.visible = false; }); lv.robots = lv.d.classes.map((who, i) => makeRobot(lv, X(i) * .8, ['#7f8c99', '#ff8a6b', '#5aa9e6'][i], who));
    lv.solved({ title: t('family.okTitle'), msg: t('family.ok'), code: lv.d.code, out: lv.d.says.join(' | ') });
  },
  startFix(lv) { lv.robots.forEach(r => { r.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('family.fixIntro'), why: i => t(`family.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  // ang mananayaw lang ang umiikot: siya lang ang may sariling act()
  frame(lv, time) { frameTokens(lv, time); if (lv.robots[1] && !calm) { lv.robots[1].rotation.y = time / 250; lv.robots[1].position.y = .72 + Math.abs(Math.sin(time / 180)) * .12; } }
};
