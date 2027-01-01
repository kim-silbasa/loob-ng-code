import * as THREE from 'three';

export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });

export const scene = new THREE.Scene();
scene.background = new THREE.Color('#0d3f3d');
scene.fog = new THREE.Fog('#0d3f3d', 9, 22);
export const cam = new THREE.PerspectiveCamera(72, 1, .05, 60);
cam.position.set(0, 1.6, 0); scene.add(cam);
const stereo = new THREE.StereoCamera(); stereo.aspect = .5;
scene.add(new THREE.HemisphereLight('#fff3d6', '#1c5552', .95));
const sun = new THREE.DirectionalLight('#ffffff', .55); sun.position.set(3, 8, 5); scene.add(sun);

export const mat = c => new THREE.MeshLambertMaterial({ color: c });
export function mesh(g, m, x, y, z, parent) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; }
export const cube = (w, h, d, c, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), mat(c), x, y, z, parent);
export function clear(group) {
  while (group.children.length) {
    const c = group.children[0]; group.remove(c);
    c.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
  }
}

/* paligid ng pabrika */
mesh(new THREE.CircleGeometry(20, 40), mat('#c98f4e'), 0, 0, 0, scene).rotation.x = -Math.PI / 2;
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2 + .26;
  cube(.5, 7, .5, '#176662', Math.sin(a) * 10, 3.5, Math.cos(a) * 10, scene).rotation.y = a;
  cube(3.6, 2.2, .1, '#8fd3c4', Math.sin(a + .26) * 10.6, 4.6, Math.cos(a + .26) * 10.6, scene).rotation.y = a + .26;
}
mesh(new THREE.CylinderGeometry(11.4, 11.4, 7, 36, 1, true), new THREE.MeshLambertMaterial({ color: '#12544f', side: THREE.BackSide }), 0, 3.5, 0, scene);

/* pagtingin */
export const look = { yaw: 0, pitch: .12, vr: false, motion: false };
let zeroYaw = 0, needZero = false;
const rad = Math.PI / 180, Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), F = new THREE.Vector3();
const devQ = new THREE.Quaternion(), q0 = new THREE.Quaternion(), qx = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), e1 = new THREE.Euler();

function onOrientation(e) {
  if (e.alpha === null || e.beta === null) return;
  const ang = (screen.orientation?.angle ?? window.orientation ?? 0) * rad;
  e1.set(e.beta * rad, e.alpha * rad, -e.gamma * rad, 'YXZ');
  devQ.setFromEuler(e1).multiply(qx).multiply(q0.setFromAxisAngle(Z, -ang));
  if (!look.motion) { look.motion = true; needZero = true; }
}
/** Sa iPhone, dapat itong tawagin mula sa mismong pag-tap ng player. */
export async function askMotion() {
  try { if (window.DeviceOrientationEvent?.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch { /* tinanggihan */ }
}
export function startMotion() { look.motion = false; addEventListener('deviceorientation', onOrientation); }
export function stopMotion() { removeEventListener('deviceorientation', onOrientation); look.motion = false; }
export function recenter() { look.yaw = 0; if (look.motion) needZero = true; else look.pitch = .12; }

export function updateLook() {
  look.pitch = Math.max(-1.2, Math.min(1.2, look.pitch));
  if (look.motion && look.vr) {
    if (needZero) { F.set(0, 0, -1).applyQuaternion(devQ); zeroYaw = Math.atan2(-F.x, -F.z); needZero = false; }
    cam.quaternion.setFromAxisAngle(Y, look.yaw - zeroYaw).multiply(devQ);
  } else cam.quaternion.setFromEuler(e1.set(look.pitch, look.yaw, 0, 'YXZ'));
  cam.updateMatrixWorld();
}

export function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight;
  cam.fov = look.vr ? 78 : cam.aspect < 1 ? Math.min(100, 2 * Math.atan(Math.tan(32 * rad) / cam.aspect) / rad) : 68;
  cam.updateProjectionMatrix();
  document.getElementById('turn').hidden = !(look.vr && innerHeight > innerWidth);
}
addEventListener('resize', resize);

export function render() {
  const w = innerWidth, h = innerHeight;
  if (!look.vr) { renderer.setViewport(0, 0, w, h); renderer.render(scene, cam); return; }
  stereo.eyeSep = .062; cam.focus = 4; stereo.update(cam); renderer.setScissorTest(true);
  [stereo.cameraL, stereo.cameraR].forEach((eye, i) => {
    renderer.setViewport(i * w / 2, 0, w / 2, h); renderer.setScissor(i * w / 2, 0, w / 2, h); renderer.render(scene, eye);
  });
  renderer.setScissorTest(false);
}
