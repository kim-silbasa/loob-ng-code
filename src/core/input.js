import { look } from './view.js';
import { pressAt, pressHover } from './targets.js';
import { load, save } from '../storage.js';
import { t } from '../i18n/index.js';

const DEFAULT = { x: 0, o: 1, run: 7 };
let map = load('pad', DEFAULT), prev = [], cal = null, drag = null;
export const pad = { connected: false, id: '', text: () => t('pad.none') };
const say = f => { pad.text = f; document.getElementById('pad').textContent = f(); };
export const calibrate = () => { cal = ['x', 'o', 'run']; map = { ...DEFAULT }; say(() => t('pad.x')); };

/** act: { x, o, run, left, right, center, words } */
export function updatePad(dt, playing, act, onStart) {
  let p = null; try { p = [...navigator.getGamepads()].find(Boolean); } catch { /* bawal dito */ }
  if (!p) { if (pad.connected) { pad.connected = false; say(() => t('pad.none')); } prev = []; return; }
  const now = p.buttons.map(b => b.pressed || b.value > .5), hit = i => now[i] && !prev[i];
  if (!pad.connected || !prev.length) { pad.connected = true; pad.id = p.id; prev = now; if (!cal) say(() => t('pad.on', { id: p.id.slice(0, 60) })); return; }
  const any = now.findIndex((v, i) => v && !prev[i]);
  if (cal) {
    if (any >= 0) {
      map[cal.shift()] = any;
      if (cal.length) { const k = cal[0]; say(() => t('pad.' + k)); } else { cal = null; save('pad', map); say(() => t('pad.done')); }
    }
  } else if (playing) {
    for (const k of ['x', 'o', 'run']) if (hit(map[k])) act[k]();
    const free = i => !Object.values(map).includes(i);
    if (hit(14) && free(14)) act.left(); if (hit(15) && free(15)) act.right(); if (hit(9) && free(9)) act.center(); if (hit(3) && free(3)) act.words();
    const dz = v => Math.abs(v) > .18 ? v : 0;
    look.yaw -= dz(p.axes[2] || 0) * dt * 1.7; if (!(look.motion && look.vr)) look.pitch -= dz(p.axes[3] || 0) * dt * 1.3;
  } else if (any === map.x) onStart();
  else if (any >= 0) say(() => t('pad.button', { n: any }));
  prev = now;
}

export function listen(isPlaying, act, leave) {
  document.getElementById('c').addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; });
  addEventListener('pointermove', e => {
    if (!drag || !isPlaying()) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    look.yaw += dx * .004; if (!(look.motion && look.vr)) look.pitch += dy * .004;
  });
  addEventListener('pointerup', e => {
    if (drag && drag.m < 8 && isPlaying()) { if (look.vr) pressHover(); else pressAt(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }
    drag = null;
  });
  addEventListener('pointercancel', () => { drag = null; });
  const keys = { enter: 'x', ' ': 'x', x: 'x', o: 'o', backspace: 'o', r: 'run', arrowleft: 'left', arrowright: 'right', c: 'center', g: 'words' };
  addEventListener('keydown', e => {
    if (!isPlaying() || e.repeat) return;
    if (e.key === 'Escape') return leave();
    const k = keys[e.key.toLowerCase()]; if (k) { e.preventDefault(); act[k](); }
  });
}

