import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { minifig, brickDog, foodMesh, kitchen, table, COL } from './bricks.js';
export function make(renderer) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1b2a4a');
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
  scene.add(new THREE.HemisphereLight('#cfe0ff', '#6b4a2a', 0.8));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.4); sun.position.set(6, 14, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -0.0005; scene.add(sun);
  scene.add(kitchen()); const tb = table(10, 4); tb.position.set(-1, 0, -2); scene.add(tb);
  const figs = ['tatay', 'nanay', 'migs', 'ella'].map((w, i) => { const f = minifig(w); f.root.position.set(-5 + i * 2.6, 0, 2); scene.add(f.root); return f; });
  const d = brickDog(); d.root.position.set(6, 0, 2.5); d.root.rotation.y = -0.6; scene.add(d.root);
  ['chicken', 'fish', 'adobo', 'lechon', 'lumpia'].forEach((k, i) => { const m = foodMesh(k); m.position.set(-4 + i * 1.8, 3.4, -2); scene.add(m); });
  const cam = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 200); cam.position.set(0, 7, 24); cam.lookAt(0, 4, 0);
  return { scene, cam, update(t) { figs[0].pose('walk', t); figs[1].pose('throw', t); figs[2].pose('cheer', t); figs[3].pose('stand', t); figs[2].setFace('happy'); figs[3].setFace('shock'); d.pose('sit', t); } };
}
