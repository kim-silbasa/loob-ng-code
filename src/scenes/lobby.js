import * as THREE from 'three';
import { cube, mesh, mat } from '../core/view.js';
import { Panel, INK, CREAM, plate, wrap, fit, sans, mono } from '../core/panel.js';
import { target } from '../core/targets.js';
import { LANGS } from '../data/index.js';
import { TOTAL } from '../levels/index.js';
import { countDone } from '../storage.js';
import { Byte } from '../core/byte.js';
import { voice, whenVoices } from '../core/voice.js';
import { sfx } from '../core/audio.js';
import { t } from '../i18n/index.js';

export function lobby(room, { onDoor, onSwitch, onGlossary, onHelp, gaze }) {
  const head = new Panel(4.4, .95, 200, (g, w) => {
    g.textAlign = 'center'; g.fillStyle = CREAM; g.font = sans(80, 800); g.fillText('Inside the Code', w / 2, 60);
    const help = t(gaze ? 'lobby.helpGaze' : 'lobby.help'); fit(g, help, s => sans(s, 400), 42, w - 20); g.fillText(help, w / 2, 142);
  });
  head.mesh.position.set(0, 4.25, -5); room.add(head.mesh);
  Object.values(LANGS).forEach((L, i) => {
    const a = (i - 1) * .56, g = new THREE.Group(), done = countDone(L.id); g.position.set(Math.sin(a) * 5, 0, -Math.cos(a) * 5); g.rotation.y = -a; room.add(g);
    cube(2.3, 3.3, .3, '#0a3331', 0, 1.65, -.12, g);
    const door = cube(1.9, 2.95, .16, L.color, 0, 1.5, .1, g);
    for (const y of [.45, .95]) cube(1.5, .1, .05, '#ffffff', 0, y, .2, g);
    mesh(new THREE.SphereGeometry(.08, 14, 10), mat('#fff6df'), .75, 1.25, .25, g);
    const lamp = mesh(new THREE.SphereGeometry(.13, 16, 12), new THREE.MeshBasicMaterial({ color: done ? '#8dff9a' : '#fff0b0' }), 0, 3.48, .05, g);
    const sign = new Panel(1.8, 1.35, 220, (c, w, h) => {
      plate(c, w, h, INK, null, 20); c.textAlign = 'center'; c.fillStyle = L.color; fit(c, L.name, s => sans(s, 800), 66, w - 40); c.fillText(L.name, w / 2, 56);
      c.fillStyle = '#9fe8d6'; fit(c, L.sample, mono, 34, w - 36); c.fillText(L.sample, w / 2, 122);
      c.fillStyle = CREAM; c.font = sans(29, 400); wrap(c, t('trait.' + L.id), w - 50).forEach((l, n) => c.fillText(l, w / 2, 176 + n * 36));
      if (done) { c.fillStyle = '#8dff9a'; c.font = sans(27); c.fillText(t('lobby.done', { n: done, total: TOTAL }), w / 2, 264); }
    });
    sign.mesh.position.set(0, 2.15, .21); g.add(sign.mesh);
    target(door, 'door-' + L.id, () => onDoor(L), on => { door.position.z = on ? .2 : .1; sign.mesh.position.z = on ? .31 : .21; lamp.scale.setScalar(on ? 1.6 : 1); });
  });
  /* mga pindutan sa harap: glossary, wika, boses */
  const button = (id, a, label, press) => {
    const p = new Panel(1.65, .5, 220, (g, w, h) => { plate(g, w, h, CREAM, INK, 24); g.textAlign = 'center'; g.fillStyle = INK; fit(g, label(), sans, 40, w - 40); g.fillText(label(), w / 2, h / 2 + 2); });
    p.mesh.rotation.order = 'YXZ'; p.mesh.position.set(Math.sin(a) * 3.2, .55, -Math.cos(a) * 3.2); p.mesh.rotation.set(-.45, -a, 0); room.add(p.mesh);
    target(p.mesh, id, press, on => p.mesh.scale.setScalar(on ? 1.1 : 1)); return p;
  };
  button('glossary', -.6, () => t('lobby.glossary'), onGlossary);
  button('switch', 0, () => t('lobby.switch'), onSwitch);
  button('help', 1.15, () => t('lobby.controls'), onHelp);
  const sound = button('voice', .6, () => t(!voice.ready ? 'voice.none' : voice.on ? 'voice.on' : 'voice.off'), () => { if (!voice.ready) return sfx.bad(); sfx.tap(); if (voice.toggle()) voice.say(t('voice.hello')); sound.redraw(); });
  whenVoices(() => sound.redraw());
  const byte = new Byte(room, [-3.9, 0, -2.2], 1.1); byte.say(t('byte.hello'));
  target(byte.body, 'byte', () => { sfx.tap(); byte.react('joke'); voice.say(byte.text); });
  return { name: 'lobby', back() {}, run() {}, cycle() {}, frame(time, dt) { byte.frame(time, dt); }, dispose() { whenVoices(() => {}); } };
}
