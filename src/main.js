import * as THREE from 'three';
import '@fontsource/lexend/latin-400.css';
import '@fontsource/lexend/latin-700.css';
import '@fontsource/lexend/latin-800.css';
import '@fontsource/ibm-plex-mono/latin-700.css';
import './styles.css';
import { scene, cam, look, clear, recenter, updateLook, render, resize, askMotion, startMotion, stopMotion } from './core/view.js';
import { board, boardPanel, forgetPanels, redrawAll, whenShown, markPanels, keepBoard } from './core/panel.js';
import { clearTargets, stashTargets, updateTargets, pressHover, findTarget, getHover } from './core/targets.js';
import { calibrate, listen, pad, updatePad } from './core/input.js';
import { sfx, unlockAudio } from './core/audio.js';
import { voice } from './core/voice.js';
import { Level } from './core/level.js';
import { lobby } from './scenes/lobby.js';
import { menu } from './scenes/menu.js';
import { tutorial } from './scenes/tutorial.js';
import { ending } from './scenes/ending.js';
import { glossary, glossaryLang } from './scenes/glossary.js';
import { getLang, setLang, t } from './i18n/index.js';
import { load, save } from './storage.js';
import { refreshStudy } from './study/ui.js';
import { peek as byteAtEdge } from './peek.js';

const $ = id => document.getElementById(id);
const room = new THREE.Group(), front = new THREE.Group(); scene.add(room, front); // front: glossary na binuksan sa loob ng level
const gazing = () => look.vr && !pad.connected; // walang controller: titig ang pampili
let cur = null, under = null, playing = false, lock = null, toastTimer = 0;

/* ===== paglipat ng lugar: lobby -> menu -> level ===== */
function go(make) { cur?.dispose(); under?.dispose(); under = null; clear(front); room.visible = true; voice.stop(); clear(room); clearTargets(); forgetPanels(boardPanel); cur = make(); }
const toLobby = () => go(() => lobby(room, { gaze: gazing(), onDoor: L => { sfx.ok(); toMenu(L); recenter(); }, onHelp: () => { sfx.ok(); toTutorial(); }, onGlossary: () => { sfx.ok(); toWords(); }, onSwitch: () => { sfx.tap(); useLang(getLang() === 'tl' ? 'en' : 'tl'); toLobby(); } }));
const toMenu = L => go(() => menu(room, L, { onLevel: def => { sfx.ok(); go(() => new Level(def, L, room, () => (cur.completed ? toEnding(L) : toMenu(L)), peek)); recenter(); }, onBack: () => { sfx.tap(); toLobby(); } }));
const toEnding = L => { go(() => ending(room, L, { onDone: () => { sfx.tap(); toMenu(L); recenter(); } })); recenter(); };
const toTutorial = () => { go(() => tutorial(room, { gaze: gazing(), onDone: () => { save('tutorial', true); toLobby(); recenter(); } })); recenter(); };
const toWords = () => { go(() => glossaryLang(room, { onPick: L => { sfx.ok(); go(() => glossary(room, L, { onBack: () => { sfx.tap(); toWords(); } })); recenter(); }, onBack: () => { sfx.tap(); toLobby(); } })); recenter(); };
/** Buksan ang glossary sa loob ng level. Nakahinto ang level at babalik sa mismong kinaroroonan. */
function peek() {
  if (under || !(cur instanceof Level)) return;
  const level = under = cur; level.pause(); sfx.ok(); voice.stop();
  const targets = stashTargets(), panels = markPanels(), screen = keepBoard(); room.visible = false;
  cur = glossary(front, level.L, { onBack() { sfx.tap(); voice.stop(); cur.dispose(); clear(front); panels(); targets(); room.visible = true; scene.add(boardPanel.mesh); screen(); cur = level; under = null; level.resume(); recenter(); } }); recenter();
}

/* ===== wika ===== */
function useLang(l) {
  setLang(l); save('lang', l); document.documentElement.lang = l === 'tl' ? 'fil' : 'en';
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $('pad').textContent = pad.text(); $('report').hidden = true; refreshStudy();
}
document.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { useLang(b.dataset.lang); toLobby(); $('lang').hidden = true; $('start').hidden = false; $('start').querySelector('button:not([hidden])').focus(); }; });
$('relang').onclick = () => { $('start').hidden = true; $('lang').hidden = false; };

/* ===== simula at labas ===== */
function toast(s) { $('toast').textContent = s; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000); }
async function begin(vr) {
  unlockAudio(); voice.unlock();
  const asked = vr ? askMotion() : null;
  if (vr) document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
  look.vr = vr; playing = true; fps.n = fps.time = 0; fps.low = Infinity; $('start').hidden = true; $('exit').hidden = false; $('exit').classList.toggle('vr', vr); document.activeElement?.blur(); if (load('tutorial', false)) toLobby(); else toTutorial(); recenter(); resize();
  if (!vr) return toast(t('toast.screen'));
  await asked; if (!playing) return;
  startMotion();
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* hindi suportado */ }
  setTimeout(() => { if (playing && look.vr && !look.motion) toast(t('toast.noMotion')); }, 1800);
}
function leave() {
  if (fps.time > 1) lastFps = { avg: Math.round(fps.n / fps.time), low: fps.low === Infinity ? '-' : fps.low };
  $('toast').hidden = true; playing = false; look.vr = false; stopMotion(); lock?.release(); lock = null;
  if (document.fullscreenElement) document.exitFullscreen();
  $('start').hidden = false; $('exit').hidden = true; refreshStudy(); toLobby(); recenter(); resize();
}
$('play').onclick = () => begin(false); $('vr').onclick = () => begin(true); $('exit').onclick = leave; $('calib').onclick = calibrate;

/* ===== pagsusuri ng phone ===== */
const fps = { n: 0, time: 0, low: Infinity, sec: 0, frames: 0 }; let lastFps = null;
$('check').onclick = async () => {
  const asked = askMotion(), draw = motion => {
    const rows = [['https', t(isSecureContext ? 'check.yes' : 'check.no')], ['motion', motion], ['offline', t(navigator.serviceWorker?.controller ? 'check.yes' : 'check.offlineNo')], ['pad', pad.connected ? pad.id : t('check.padNone')], ['fps', lastFps ? t('check.fpsVal', lastFps) : t('check.fpsNone')]];
    $('report').replaceChildren(...rows.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = t('check.' + k); b.textContent = v; return [a, b]; }));
    $('report').hidden = false;
  };
  draw(t('check.wait')); await asked; if (playing) return;
  startMotion(); await new Promise(r => setTimeout(r, 1500)); if (playing) return;
  const ok = look.motion; stopMotion(); draw(t(ok ? 'check.yes' : 'check.no'));
};

/* ===== controls ===== */
const act = { x: pressHover, o: () => cur.back(), run: () => cur.run(), left: () => cur.cycle(-1), right: () => cur.cycle(1), center: recenter, words: peek };
listen(() => playing, act, leave);
const padStart = () => { if (!$('lang').hidden) document.querySelector(`[data-lang=${load('lang', 'tl')}]`).click(); else if (!$('start').hidden && !$('play').hidden) begin(false); };

let last = performance.now();
function frame(time) {
  requestAnimationFrame(frame);
  const real = (time - last) / 1000, dt = Math.max(0, Math.min(.05, real)); last = time;
  if (playing && real > 0) {
    fps.n++; fps.time += real; fps.sec += real; fps.frames++;
    if (fps.sec >= 1) { if (fps.time > 2) fps.low = Math.min(fps.low, Math.round(fps.frames / fps.sec)); fps.sec = fps.frames = 0; }
  }
  updatePad(dt, playing, act, padStart); updateLook();
  updateTargets(dt, playing, gazing());
  cur.frame(time, dt); render();
}

whenShown(msg => { if (playing) voice.say(msg); });
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {}); // para gumana kahit walang internet

$('ios').hidden = !(/iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone);
byteAtEdge($('lang'), $('start')); useLang(load('lang', 'tl')); toLobby(); resize(); requestAnimationFrame(frame);
Promise.all(['400 40px Lexend', '700 40px Lexend', '800 40px Lexend', '700 40px "IBM Plex Mono"'].map(f => document.fonts.load(f))).then(redrawAll).catch(() => {});

/* pang-test: loob.aim('door-java'); loob.press('x') */
const O = new THREE.Vector3();
window.loob = {
  press: k => act[k](),
  get hover() { return getHover()?.userData.id; },
  get state() { return { scene: cur.name || 'level', step: cur.step, miss: cur.miss, slot: cur.slot, held: cur.held, choice: cur.choice, round: cur.round, playing, ...board }; },
  setClock(s) { cur.clock = s; },
  aim(id) {
    const o = findTarget(id); if (!o) return false;
    o.getWorldPosition(O).sub(cam.position); look.yaw = Math.atan2(-O.x, -O.z); look.pitch = Math.atan2(O.y, Math.hypot(O.x, O.z)); return true;
  }
};
