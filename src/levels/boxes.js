// Level 2: Mga Kahon. Variables at data types.
import * as THREE from 'three';
import { cube } from '../core/view.js';
import { Panel, INK, CREAM, plate, fit, sans, mono, show } from '../core/panel.js';
import { target } from '../core/targets.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';
import { startTokens, takeBack, putIn, drop, hideTokens, frameTokens } from './kit.js';

const X = i => (i - 1.5) * 1.55;
const code = lv => lv.d.names.map((n, i) => lv.slot[i] === null ? n + ' = ?' : lv.d.line(n, lv.d.values[lv.slot[i]])).concat(lv.d.print);
const info = (lv, msg) => show({ title: t('boxes.tryTitle'), msg, code: code(lv) });

function onBox(lv, i) {
  const { d, slot } = lv;
  if (lv.step === 'learn') return lv.lessons[i]();
  if (lv.step !== 'try') return;
  if (lv.held === null) { sfx.tap(); const v = takeBack(lv, i); return info(lv, v === null ? t('place.pickFirst') : t('place.taken', { v: d.values[v] })); }
  const v = lv.held, error = d.reject(v, i);
  if (error) return lv.bad({ title: t('boxes.rejectTitle'), msg: t('boxes.reject'), code: [d.line(d.names[i], d.values[v])], hi: 0, out: error });
  putIn(lv, i);
  const widened = lv.L.id === 'java' && v !== i;
  info(lv, t(slot.every(s => s !== null) ? 'boxes.full' : widened ? 'boxes.widened' : 'place.placed'));
}

export default {
  n: 2, data: 'boxes', learnCount: 4,
  learnNames: lv => lv.d.names,
  build(lv) {
    const d = lv.d = lv.L.boxes(words()); Object.assign(lv, { slot: [null, null, null, null], held: null, slots: [], bodies: [] });
    d.names.forEach((name, i) => {
      lv.lessons[i] = () => lv.see(i, name, t(`boxes.${lv.L.id}.${i}`), [d.line(name, d.values[i])]);
      const g = new THREE.Group(); g.position.set(X(i), .72, -3.7); lv.room.add(g);
      const body = cube(1.35, .72, .85, '#b9763a', 0, .37, 0, g); cube(1.42, .09, .92, '#8a5426', 0, .74, 0, g);
      const lab = new Panel(1.25, .6, 240, (c, w, h) => {
        const v = lv.slot[i], empty = v === null; plate(c, w, h, CREAM, lv.L.color, 16); c.textAlign = 'center';
        c.fillStyle = INK; fit(c, name, mono, 40, w - 36); c.fillText(name, w / 2, 48);
        c.fillStyle = empty ? '#6b6049' : '#a5301a'; c.font = empty ? sans(27, 400) : mono(42); c.fillText(empty ? t('place.empty') : d.values[v], w / 2, 103);
      });
      lab.mesh.position.set(0, .37, .44); g.add(lab.mesh); lv.slots[i] = lab; lv.bodies[i] = g;
      target(body, 'box-' + i, () => onBox(lv, i), on => { g.position.y = on ? .79 : .72; body.material.color.set(on ? '#dd9650' : '#b9763a'); });
    });
    show({ title: t('boxes.learnTitle', { name: lv.L.name }), msg: t('boxes.learnMsg'), code: d.names.map(n => n + ' ...') });
  },
  startTry(lv) {
    startTokens(lv, { labels: lv.d.values, order: [1, 3, 0, 2], pos: k => [X(k) * .88, 1.72, -3.4], size: [1, .42], onPick: v => info(lv, t('boxes.held', { v: lv.d.values[v] })) });
    info(lv, t('place.pick'));
  },
  runTry(lv) {
    const { d, slot } = lv;
    if (slot.some(v => v === null)) { sfx.bad(); return info(lv, t('boxes.notFull')); }
    if (slot.every((v, i) => v === i)) lv.solved({ title: t('ui.okTitle'), msg: t('boxes.ok'), code: code(lv), out: d.output(slot) });
    else lv.bad({ title: t('boxes.wrongTitle'), msg: t('boxes.wrong', { name: lv.L.name, want: d.output([0, 1, 2, 3]) }), code: code(lv), out: d.output(slot) });
  },
  startFix(lv) { lv.bodies.forEach(b => { b.visible = false; }); hideTokens(lv); },
  fix: lv => ({ ...lv.d.fix, intro: t('boxes.fixIntro'), why: i => t(`boxes.fix.${lv.L.id}.${i}`) }),
  release(lv) { if (!drop(lv)) return false; info(lv, t('place.dropped')); return true; },
  frame: frameTokens
};
