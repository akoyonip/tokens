import * as THREE from 'three';
const Q = new URLSearchParams(location.search);
const gl = document.getElementById('gl'), ov = document.getElementById('ov').getContext('2d');
await Promise.all(['40px Toy', '700 40px Jost', '500 40px Jost'].map(f => document.fonts.load(f)));
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.95; renderer.outputColorSpace = THREE.SRGBColorSpace;
if (Q.get('test')) {
  const T = await import('./test.js'); const s = T.make(renderer); window.DUR = 5;
  window.render = t => { s.update(t); renderer.render(s.scene, s.cam); };
} else {
  const tl = await (await fetch('timeline.json', { cache: 'no-store' })).json();
  const film = await import('./film3d.js'); film.setup(tl, renderer); window.DUR = film.DUR();
  window.render = t => film.renderFilm(t, renderer, ov);
}
window.READY = true;
