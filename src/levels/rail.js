// Level 5: Ang Riles. for at while loop.
import { cube } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, takeBack, putIn, drop, hideTokens, frameTokens } from './kit.js';

const PILE = 36; // ganito karami ang tatambak kapag ayaw huminto ng loop
const code = lv => lv.d.code(lv.slot.map(v => v === null ? '___' : lv.d.parts[v]));
const info = (lv, msg) => show({ title: t('rail.tryTitle'), msg, code: code(lv) });

/* isang kahon bawat ikot ng loop, nahuhulog sa riles */
function clearCrates(lv) { lv.crates.forEach(c => { lv.room.remove(c); c.geometry.dispose(); c.material.dispose(); }); lv.crates = []; }
function dropCrates(lv, n) {
  clearCrates(lv); const pile = n >= PILE;
  for (let i = 0; i < n; i++) {
    const c = cube(.25, .25, .25, ['#ffc93c', '#dd9650', '#8fd3c4'][i % 3], pile ? (i % 9 - 4) * .6 + (i % 2) * .15 : (i - (n - 1) / 2) * .6, 5 + i * (pile ? .25 : .9), -3.2, lv.room);
    c.userData.floor = .84 + (pile ? Math.floor(i / 9) * .26 : 0); lv.crates.push(c);
  }
}
function onSlot(lv, i) {
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, v === null ? t('rail.slot.' + i) : t('place.taken', { v: lv.d.parts[v] })); }
  if (lv.d.fits && lv.d.fits[lv.held] !== i) return lv.bad({ title: t('ui.wrongTitle'), msg: t('rail.slot.' + i), code: code(lv) });
  putIn(lv, i); info(lv, t(lv.slot.every(v => v !== null) ? 'rail.full' : 'place.placed'));
}

export default {
  n: 5, data: 'rail', learnCount: 4,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.rail(words()); Object.assign(lv, { slot: [null, null, null], held: null, slots: [], crates: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`rail.${lv.L.id}.${i}`) })));
    show({ title: t('rail.learnTitle', { name: lv.L.name }), msg: t('rail.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    lv.slot.forEach((_, i) => {
      const p = new Panel(1.55, .5, 240, (c, w, h) => {
        const v = lv.slot[i]; plate(c, w, h, CREAM, lv.L.color, 18); c.textAlign = 'center'; c.fillStyle = v === null ? '#6b6049' : INK;
        const s = v === null ? t('rail.part.' + i) : lv.d.parts[v]; fit(c, s, v === null ? sans : mono, 46, w - 40); c.fillText(s, w / 2, h / 2 + 3);
      });
      p.mesh.position.set((i - 1) * 1.7, 1.25, -3.5); lv.room.add(p.mesh); lv.slots[i] = p;
      target(p.mesh, 'slot-' + i, () => onSlot(lv, i), on => p.mesh.scale.setScalar(on ? 1.07 : 1));
    });
    startTokens(lv, { labels: lv.d.parts, order: [2, 0, 3, 1], pos: k => [(k - 1.5) * 1.3, 1.76, -3.3], size: [1.15, .38], onPick: v => { clearCrates(lv); info(lv, t('rail.held', { v: lv.d.parts[v] })); } });
    info(lv, t('rail.goal'));
  },
  runTry(lv) {
    if (lv.slot.some(v => v === null)) { sfx.bad(); return info(lv, t('rail.notFull')); }
    const r = lv.d.run(lv.slot); dropCrates(lv, r.endless ? PILE : r.count);
    if (r.endless) return lv.bad({ title: t('rail.endlessTitle'), msg: t('rail.endless'), code: code(lv), out: r.out });
    if (r.why) return lv.bad({ title: t('ui.wrongTitle'), msg: t('rail.wrong.' + r.why), code: code(lv), out: r.out });
    lv.solved({ title: t('ui.okTitle'), msg: t('rail.ok'), code: code(lv), out: r.out });
  },
  startFix(lv) { clearCrates(lv); lv.slots.forEach(p => { p.mesh.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('rail.fixIntro'), why: i => t(`rail.fix.${i}`) }),
  onFix(lv, i) { dropCrates(lv, lv.d.fix.results[i].split(/[ |]+/).length); },
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame(lv, time, dt) { frameTokens(lv, time); lv.crates.forEach(c => { c.position.y = Math.max(c.userData.floor, c.position.y - dt * 6); }); }
};
