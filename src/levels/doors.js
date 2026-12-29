// Level 4: Mga Pintuan. if, else if, else, paghahambing, at and/or/not.
import * as THREE from 'three';
import { cube, mesh, mat } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { learnRow, hideLearnRow, startTokens, drop, hideTokens, frameTokens } from './kit.js';

const X = i => (i - 1) * 2, SKIN = ['#8fd3c4', '#ff8a6b', '#c79bff', '#5aa9e6'];
const info = (lv, msg, hi = -1) => show({ title: t('doors.tryTitle'), msg, code: lv.d.code, hi });

/* customer: mukha at edad */
const face = (lv, v) => (c, w, h) => {
  plate(c, w, h, SKIN[v], INK, 40); c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 6; c.textAlign = 'center';
  for (const x of [.34, .66]) { c.beginPath(); c.arc(w * x, h * .27, 9, 0, 7); c.fill(); }
  c.beginPath(); c.arc(w / 2, h * .33, 22, .3, Math.PI - .3); c.stroke();
  c.font = mono(56); c.fillText(lv.d.ages[v], w / 2, h * .74);
};

function onDoor(lv, i) {
  if (lv.held === null) { sfx.tap(); return info(lv, t(lv.inside.size === lv.d.ages.length ? 'doors.full' : 'doors.pick'), lv.d.hi[i]); }
  const age = lv.d.ages[lv.held], right = lv.d.door(age);
  if (right !== i) return lv.bad({ title: t('doors.wrongTitle'), msg: t(`doors.wrong.${right}`, { age }), code: lv.d.code, hi: lv.d.hi[right], out: lv.d.trace(age) });
  lv.inside.add(lv.held); lv.held = null; sfx.ok(); lv.counts[i]++; lv.signs[i].redraw(); lv.lamps[i].material.color.set('#8dff9a');
  show({ title: t('doors.openTitle'), msg: t(lv.inside.size === lv.d.ages.length ? 'doors.full' : 'doors.next'), code: lv.d.code, hi: lv.d.hi[i], out: lv.d.trace(age) });
}

export default {
  n: 4, data: 'doors', learnCount: 5,
  learnNames: lv => lv.d.learn.map(l => l.label),
  build(lv) {
    lv.d = lv.L.doors(words()); Object.assign(lv, { slot: [], held: null, inside: new Set(), counts: [0, 0, 0], signs: [], lamps: [], frames: [] });
    learnRow(lv, lv.d.learn.map((l, i) => ({ ...l, msg: t(`doors.${lv.L.id}.${i}`) })));
    show({ title: t('doors.learnTitle', { name: lv.L.name }), msg: t('doors.learnMsg'), code: lv.d.learn.map(l => l.label) });
  },
  startTry(lv) {
    hideLearnRow(lv);
    lv.d.names.forEach((name, i) => {
      const g = new THREE.Group(); g.position.set(X(i), .72, -4.1); lv.room.add(g); lv.frames.push(g);
      cube(1.7, 1.3, .16, INK, 0, .6, -.06, g); const door = cube(1.45, 1.14, .1, lv.L.color, 0, .58, .06, g);
      mesh(new THREE.SphereGeometry(.05, 10, 8), mat(CREAM), .6, .3, .15, g);
      lv.lamps[i] = mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff0b0' }), .72, 1.16, .1, g);
      const p = lv.signs[i] = new Panel(1.35, .62, 240, (c, w, h) => {
        plate(c, w, h, CREAM, null, 16); c.textAlign = 'center'; c.fillStyle = INK; fit(c, lv.d.keywords[i], mono, 44, w - 36); c.fillText(lv.d.keywords[i], w / 2, 46);
        c.fillStyle = '#a5301a'; const s = `${name}: ${lv.counts[i]}`; fit(c, s, sans, 36, w - 36); c.fillText(s, w / 2, 104);
      });
      p.mesh.position.set(0, .78, .13); g.add(p.mesh);
      target(door, 'slot-' + i, () => onDoor(lv, i), on => { g.scale.setScalar(on ? 1.05 : 1); });
    });
    startTokens(lv, { labels: lv.d.ages.map(String), order: [2, 0, 3, 1], pos: k => [(k - 1.5) * .85, .98, -2.9], size: [.55, .6], heldScale: .5, draw: v => face(lv, v), gone: v => lv.inside.has(v), onPick: v => info(lv, t('doors.held', { age: lv.d.ages[v] })) });
    info(lv, t('doors.pick'));
  },
  runTry(lv) {
    if (lv.inside.size < lv.d.ages.length) { sfx.bad(); return info(lv, t('doors.notFull')); }
    lv.solved({ title: t('ui.okTitle'), msg: t('doors.ok'), code: lv.d.code });
  },
  startFix(lv) { lv.frames.forEach(g => { g.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('doors.fixIntro'), why: i => t(`doors.fix.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame: frameTokens
};
