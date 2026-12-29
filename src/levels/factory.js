// Level 8: Sirang Pabrika. Apat na bug, may oras.
import * as THREE from 'three';
import { mesh } from '../core/view.js';
import { Panel, INK, GOLD, plate, mono, show } from '../core/panel.js';
import { sfx } from '../core/audio.js';
import { t, words } from '../i18n/index.js';

const LIMIT = 180, EXTRA = 60;
const clockText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default {
  n: 8, data: 'factory', learnCount: 0, learnNames: () => [],
  build(lv) {
    lv.d = lv.L.factory(words()); lv.clock = LIMIT; lv.shown = LIMIT; lv.lamps = [];
    lv.d.rounds.forEach((_, i) => { lv.lamps[i] = mesh(new THREE.SphereGeometry(.1, 14, 10), new THREE.MeshBasicMaterial({ color: '#7a1f12' }), [-1.6, -1, 1, 1.6][i], .6, -3, lv.room); });
    lv.clockP = new Panel(1, .34, 240, (c, w, h) => { const low = lv.shown <= 30; plate(c, w, h, INK, low ? '#ff6b57' : GOLD, 14); c.textAlign = 'center'; c.fillStyle = low ? '#ff9d8e' : GOLD; c.font = mono(52); c.fillText(clockText(lv.shown), w / 2, h / 2 + 3); });
    lv.clockP.mesh.position.set(0, .6, -2.98); lv.room.add(lv.clockP.mesh);
    show({ title: t('factory.title'), msg: t('factory.intro'), code: [] });
  },
  startTry(lv) { lv.startFix(); },
  runTry() {}, startFix() {}, release: () => false,
  rounds: lv => lv.d.rounds.map((r, n) => ({ ...r, intro: t(`factory.story.${n}`), why: i => t(`factory.why.${n}.${i}`) })),
  onRound(lv, n) { lv.lamps[n].material.color.set('#8dff9a'); },
  frame(lv, time, dt) {
    if (lv.step !== 'fix') return;
    lv.clock -= dt;
    // Walang game over: dagdag na oras, pero bawas sa score.
    if (lv.clock <= 0) { lv.clock = EXTRA; lv.miss++; sfx.bad(); lv.shake = 1; lv.fixInfo(t('factory.timeUp', { sec: EXTRA }), '', true); }
    const s = Math.ceil(lv.clock); if (s !== lv.shown) { lv.shown = s; lv.clockP.redraw(); }
  }
};
