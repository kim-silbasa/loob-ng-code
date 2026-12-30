// Level 10: Ang Kaha. Encapsulation: private, public, getter, setter.
import * as THREE from 'three';
import { cube, mesh, mat } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, drop, hideTokens, frameTokens } from './kit.js';

const code = lv => lv.d.code(lv.d.members.map((_, v) => lv.inside.has(v)));
const all = lv => lv.inside.size === lv.d.members.length;
const line = (lv, v) => lv.d.at?.(v) ?? v + 1; // linya ng member sa code
const info = (lv, msg) => show({ title: t('vault.tryTitle'), msg, code: code(lv) });

function onBin(lv, i) {
  if (lv.held === null) { sfx.tap(); return info(lv, t(all(lv) ? 'vault.full' : 'vault.bin.' + i)); }
  const v = lv.held;
  if (lv.d.place[v] !== i) return lv.bad({ title: t(i ? 'vault.leakTitle' : 'vault.stuckTitle'), msg: t('vault.wrong.' + v), code: code(lv), hi: line(lv, v) });
  lv.inside.add(v); lv.held = null; sfx.ok(); lv.counts[i]++; lv.signs[i].redraw();
  show({ title: t('vault.tryTitle'), msg: t(all(lv) ? 'vault.full' : 'place.placed'), code: code(lv), hi: line(lv, v) });
}

export default {
  n: 10, data: 'vault', learnCount: 4,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.vault(words()); Object.assign(lv, { slot: [], held: null, inside: new Set(), counts: [0, 0], signs: [], bins: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`vault.${lv.L.id}.${i}`) })));
    show({ title: t('vault.learnTitle', { name: lv.L.name }), msg: t('vault.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    (lv.d.bins ?? ['private', 'public']).forEach((word, i) => {
      const g = new THREE.Group(); g.position.set(i ? 1.4 : -1.4, .72, -3.8); lv.room.add(g); lv.bins[i] = g;
      const body = cube(2.1, .85, .7, i ? '#8fd3c4' : '#56616e', 0, .42, 0, g);
      if (i) cube(2.2, .08, .8, '#b9763a', 0, .88, 0, g); // counter
      else mesh(new THREE.TorusGeometry(.13, .035, 10, 24), mat('#ffc93c'), .85, .45, .38, g); // hawakan ng kaha
      const p = lv.signs[i] = new Panel(1.45, .62, 240, (c, w, h) => {
        plate(c, w, h, CREAM, INK, 16); c.textAlign = 'center'; c.fillStyle = INK; fit(c, word, mono, 50, w - 36); c.fillText(word, w / 2, 48);
        const s = t('vault.binName.' + i, { n: lv.counts[i] }); c.fillStyle = '#a5301a'; fit(c, s, sans, 34, w - 36); c.fillText(s, w / 2, 104);
      });
      p.mesh.position.set(-.12, .43, .37); g.add(p.mesh);
      target(body, 'slot-' + i, () => onBin(lv, i), on => { g.scale.setScalar(on ? 1.05 : 1); });
    });
    startTokens(lv, { labels: lv.d.members, order: [2, 0, 3, 1], pos: k => [(k - 1.5) * 1.5, 1.8, -3.2], size: [1.4, .38], gone: v => lv.inside.has(v), onPick: v => info(lv, t('vault.held', { v: lv.d.members[v] })) });
    info(lv, t('vault.goal'));
  },
  runTry(lv) {
    if (!all(lv)) { sfx.bad(); return info(lv, t('vault.notFull')); }
    lv.solved({ title: t('vault.okTitle'), msg: t('vault.ok'), code: code(lv) });
  },
  startFix(lv) { lv.bins.forEach(g => { g.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('vault.fixIntro'), why: i => t(`vault.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame: frameTokens
};
