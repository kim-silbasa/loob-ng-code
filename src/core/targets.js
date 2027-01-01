import * as THREE from 'three';
import { scene, cam } from './view.js';

const DWELL = 2; // segundo ng pagtitig kapag walang controller
let list = [], hover = null, held = 0, fired = false;
const ray = new THREE.Raycaster();

const flat = color => ({ color, depthTest: false, transparent: true, fog: false });
const ret = new THREE.Mesh(new THREE.RingGeometry(.014, .022, 28), new THREE.MeshBasicMaterial(flat('#ffffff')));
const ring = new THREE.Mesh(new THREE.RingGeometry(.028, .038, 48, 1, Math.PI / 2, -Math.PI * 2), new THREE.MeshBasicMaterial({ ...flat('#8dff9a'), side: THREE.DoubleSide }));
ret.renderOrder = ring.renderOrder = 99; scene.add(ret, ring);

/** Gawing napipili ang isang bagay. repeat: puwedeng ulitin habang nakatitig. */
export function target(obj, id, press, onHover, { repeat = false } = {}) { Object.assign(obj.userData, { id, press, onHover, repeat }); list.push(obj); return obj; }
export function clearTargets() { list = []; hover = null; held = 0; fired = false; }
/** Itabi muna ang mga target habang may ibang nakabukas. Ang ibinabalik na function ang magbabalik sa kanila. */
export function stashTargets() { hover?.userData.onHover?.(false); const old = list; clearTargets(); return () => { clearTargets(); list = old; }; }
export const removeTargets = test => { list = list.filter(o => !test(o.userData.id)); if (hover && !list.includes(hover)) hover = null; };
export const findTarget = id => list.find(o => o.userData.id === id);
export const getHover = () => hover;
export const pressHover = () => hover?.userData.press();

const usable = () => list.filter(o => o.visible && !o.userData.off);
export function pressAt(x, y) { ray.setFromCamera({ x, y }, cam); ray.intersectObjects(usable())[0]?.object.userData.press(); }

export function updateTargets(dt, active, gaze) {
  ray.setFromCamera({ x: 0, y: 0 }, cam);
  const hit = active ? ray.intersectObjects(usable())[0] : null, now = hit ? hit.object : null;
  if (now !== hover) { hover?.userData.onHover?.(false); hover = now; hover?.userData.onHover?.(true); held = 0; fired = false; }
  held = gaze && hover && !fired ? held + dt : 0;
  const d = hit ? hit.distance - .05 : 3.4;
  for (const m of [ret, ring]) { m.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, d); m.quaternion.copy(cam.quaternion); }
  ret.visible = active; ret.scale.setScalar(d * (hover ? 1.5 : 1)); ret.material.color.set(hover ? '#ffc93c' : '#ffffff');
  ring.visible = held > .25; ring.scale.setScalar(d * 1.5); ring.geometry.setDrawRange(0, Math.ceil(held / DWELL * 48) * 6);
  if (held >= DWELL) { const h = hover; held = 0; fired = !h.userData.repeat; h.userData.press(); }
}
