// Toy-brick kit: glossy ABS-like plastic, studded bricks and plates, posable minifigures, a brick-built dog,
// food pieces and a kitchen set. Units: 1 = one stud pitch. Generic toy style (no brand marks).
import * as THREE from 'three';

const matCache = new Map();
export function plastic(color, o = {}) {
  if (o.map) return new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: o.map, roughness: o.rough ?? 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const key = color + JSON.stringify(o); if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o.extra });
  if (o.map) m.map = o.map; if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  matCache.set(key, m); return m;
}
export const COL = {
  white: '#f2f2ee', red: '#c91a1a', dred: '#7a1717', blue: '#1f5fbf', navy: '#1b2a4a', yellow: '#f5c518', orange: '#ef7d1a', green: '#2f8f3a',
  lgreen: '#7ac143', tan: '#d8b98a', dtan: '#a88a5c', brown: '#6b3f22', rbrown: '#5a3220', black: '#1b1b1d', grey: '#9ba1a6', dgrey: '#5b6066',
  pink: '#ef8fb4', skin: '#f6cf2a', cream: '#f4e7c8', gold: '#f2b33d', teal: '#2aa198', purple: '#7d4ab3',
};

const studGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.18, 16);
const box = (w, h, d, m) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = g.receiveShadow = true; return g; };
const cyl = (r, h, m, seg = 20, r2 = r) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), m); g.castShadow = g.receiveShadow = true; return g; };
export { box, cyl };
// a brick/plate (w x d studs, h in plate units: 3 = brick) with its studs; origin at bottom centre
export function brick(w, d, h, color, studs = true) {
  const g = new THREE.Group(), m = plastic(color), H = h * 0.4;
  const b = box(w - 0.02, H, d - 0.02, m); b.position.y = H / 2; g.add(b);
  if (studs) for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const s = new THREE.Mesh(studGeo, m); s.castShadow = true; s.position.set(i - (w - 1) / 2, H + 0.09, j - (d - 1) / 2); g.add(s); }
  return g;
}
// a large studded baseplate using instancing
export function baseplate(w, d, color) {
  const g = new THREE.Group(), m = plastic(color, { rough: 0.45 });
  const b = box(w, 0.2, d, m); b.position.y = -0.1; b.castShadow = false; g.add(b);
  const inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 12), m, w * d); const M = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { M.makeTranslation(i - (w - 1) / 2, 0.09, j - (d - 1) / 2); inst.setMatrixAt(k++, M); }
  inst.receiveShadow = true; g.add(inst); return g;
}
// canvas textures
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function brickWallTex(base, mortar) {
  return canvasTex(512, 512, (g, W, H) => {
    g.fillStyle = mortar; g.fillRect(0, 0, W, H); const bw = 128, bh = 48;
    for (let r = 0; r < H / bh; r++) for (let c = -1; c < W / bw + 1; c++) {
      const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh; g.fillStyle = base; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 2, y + 2, bw - 4, 6); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x + 2, y + bh - 8, bw - 4, 6);
    }
  });
}

// ---------- minifigure ----------
const LOOK = {
  tatay: { shirt: COL.white, pants: COL.brown, hair: COL.black, hairStyle: 'short', mus: true, print: 'tank' },
  nanay: { shirt: COL.pink, pants: COL.pink, hair: COL.rbrown, hairStyle: 'bun', dress: true, print: 'apron' },
  migs: { shirt: COL.red, pants: COL.blue, hair: COL.black, hairStyle: 'spiky', print: 'stripe' },
  ella: { shirt: COL.teal, pants: COL.teal, hair: COL.black, hairStyle: 'pig', dress: true, kid: true, print: 'dots' },
};
const faceCache = new Map();
function faceTex(who, face) {
  const key = who + face; if (faceCache.has(key)) return faceCache.get(key); const L = LOOK[who] || {};
  const t = canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = COL.skin; g.fillRect(0, 0, W, H); const cx = W / 2, cy = H / 2 - 10; g.fillStyle = '#1b1b1d'; g.strokeStyle = '#1b1b1d'; g.lineCap = 'round';
    if (face === 'happy') { g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 34, cy + 6, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
    else if (face === 'shock') { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 34, cy, 11, 15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * 34 - 3, cy - 5, 4, 0, 7); g.fill(); g.fillStyle = '#1b1b1d'; } }
    else { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 34, cy, 9, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * 34 - 3, cy - 4, 3.5, 0, 7); g.fill(); g.fillStyle = '#1b1b1d'; } }
    g.lineWidth = 8;
    if (face === 'shock') { g.beginPath(); g.ellipse(cx, cy + 52, 16, 20, 0, 0, 7); g.fill(); g.fillStyle = '#b3261e'; g.beginPath(); g.ellipse(cx, cy + 58, 10, 10, 0, 0, 7); g.fill(); }
    else if (face === 'happy') { g.beginPath(); g.arc(cx, cy + 30, 30, 0.15 * Math.PI, 0.85 * Math.PI); g.lineTo(cx - 26, cy + 42); g.closePath(); g.fillStyle = '#1b1b1d'; g.fill(); }
    else { g.beginPath(); g.arc(cx, cy + 26, 26, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
    if (L.mus) { g.fillStyle = '#3b2314'; g.beginPath(); g.ellipse(cx - 18, cy + 32, 20, 8, 0.2, 0, 7); g.ellipse(cx + 18, cy + 32, 20, 8, -0.2, 0, 7); g.fill(); }
    if (L.kid || who === 'nanay') { g.fillStyle = 'rgba(230,90,90,0.35)'; g.beginPath(); g.arc(cx - 62, cy + 26, 12, 0, 7); g.arc(cx + 62, cy + 26, 12, 0, 7); g.fill(); }
    if (who === 'nanay') { g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 34 + s * 6, cy - 12); g.lineTo(cx + s * 34 + s * 16, cy - 20); g.stroke(); } }
  });
  faceCache.set(key, t); return t;
}
function torsoTex(L) {
  return canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = L.shirt; g.fillRect(0, 0, W, H);
    if (L.print === 'stripe') { g.fillStyle = '#ffffff'; g.fillRect(0, 100, W, 26); g.fillRect(0, 150, W, 12); }
    if (L.print === 'tank') { g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.moveTo(80, 0); g.quadraticCurveTo(128, 70, 176, 0); g.fill(); }
    if (L.print === 'apron') { g.fillStyle = '#ffffff'; g.fillRect(70, 90, 116, 166); g.fillStyle = COL.red; g.fillRect(70, 150, 116, 8); }
    if (L.print === 'dots') { g.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(30 + (i % 4) * 66, 50 + (i / 4 | 0) * 70, 10, 0, 7); g.fill(); } }
  });
}
// returns { root, parts, setPose(name, t), setFace(f) }
export function minifig(who) {
  const L = LOOK[who], root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const shirt = plastic(L.shirt), pants = plastic(L.pants), skin = plastic(COL.skin), hair = plastic(L.hair);
  const legH = L.kid ? 0.75 : 1.35;
  // legs + hips (pivots at hip)
  const hip = box(1.9, 0.3, 0.95, pants); hip.position.y = legH + 0.15; body.add(hip);
  const legs = [-0.47, 0.47].map(x => { const p = new THREE.Group(); p.position.set(x, legH, 0); const l = box(0.9, legH, 0.95, pants); l.position.y = -legH / 2; const f = box(0.9, 0.18, 1.15, pants); f.position.set(0, -legH + 0.09, 0.09); p.add(l, f); body.add(p); return p; });
  let skirt = null;
  if (L.dress) { skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, legH + 0.2, 4, 1), plastic(L.shirt)); skirt.rotation.y = Math.PI / 4; skirt.scale.z = 0.62; skirt.position.y = (legH + 0.2) / 2 + 0.05; skirt.castShadow = true; body.add(skirt); legs.forEach(l => l.children.forEach(c => c.material = skin)); }
  // torso (tapered box)
  const tg = new THREE.BoxGeometry(1.9, 1.5, 0.95); const pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0) pa.setX(i, pa.getX(i) * 0.78); tg.computeVertexNormals();
  const tmat = [shirt, shirt, shirt, shirt, plastic('#ffffff', { map: torsoTex(L) }), shirt];
  const torso = new THREE.Mesh(tg, tmat); torso.castShadow = true; const ty = legH + 0.3 + 0.75; torso.position.y = ty; body.add(torso);
  // arms (pivot at shoulder)
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.86, ty + 0.5, 0); p.rotation.z = s * 0.12;
    const a = cyl(0.27, 1.05, shirt, 14); a.position.y = -0.48; const h = cyl(0.2, 0.32, skin, 12); h.position.set(0, -1.08, 0.08); h.rotation.x = 0.4; p.add(a, h); body.add(p); return p; });
  // head
  const head = new THREE.Group(); head.position.y = ty + 0.75; body.add(head);
  const neck = cyl(0.3, 0.14, skin); neck.position.y = 0.07; head.add(neck);
  const hg = new THREE.CylinderGeometry(0.62, 0.62, 0.95, 32, 1, false, Math.PI, Math.PI * 2);
  const faceM = new THREE.MeshPhysicalMaterial({ map: faceTex(who, 'n'), roughness: 0.3, clearcoat: 0.6 });
  const hd = new THREE.Mesh(hg, [faceM, skin, skin]); hd.position.y = 0.62; hd.castShadow = true; head.add(hd);
  const top = cyl(0.36, 0.2, skin); top.position.y = 1.18; head.add(top);
  // hair pieces
  const hy = 1.0;
  const cap = () => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.69, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), hair); c.scale.y = 0.62; c.position.y = hy - 0.02; c.castShadow = true; head.add(c); return c; };
  if (L.hairStyle === 'short') { cap(); const b = box(1.3, 0.5, 0.3, hair); b.position.set(0, hy - 0.15, -0.5); head.add(b); }
  if (L.hairStyle === 'bun') { cap(); const back = box(1.35, 0.9, 0.35, hair); back.position.set(0, hy - 0.3, -0.5); head.add(back); const bun = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 14), hair); bun.position.set(0, hy + 0.55, -0.35); bun.castShadow = true; head.add(bun); }
  if (L.hairStyle === 'spiky') { cap(); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 6), hair); const a = -0.9 + i * 0.36; s.position.set(Math.sin(a) * 0.4, hy + 0.45, Math.cos(a) * 0.25 - 0.1); s.rotation.z = -Math.sin(a) * 0.5; s.rotation.x = -0.3; s.castShadow = true; head.add(s); } }
  if (L.hairStyle === 'pig') { cap(); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), hair); p.position.set(s * 0.8, hy - 0.1, -0.1); p.castShadow = true; head.add(p); const tie = cyl(0.18, 0.12, plastic(COL.red)); tie.rotation.z = Math.PI / 2; tie.position.set(s * 0.6, hy - 0.05, -0.1); head.add(tie); } }
  if (L.kid) { body.scale.setScalar(0.95); }
  const hands = arms.map(a => a.children[1]);
  const fig = { root, body, legs, arms, head, hands, face: 'n',
    setFace(f) { if (f !== fig.face) { faceM.map = faceTex(who, f); faceM.needsUpdate = true; fig.face = f; } },
    pose(name, t = 0) {
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0);
      legs.forEach(l => l.rotation.set(0, 0, 0)); arms[0].rotation.set(0, 0, -0.12); arms[1].rotation.set(0, 0, 0.12);
      if (name === 'walk' || name === 'run') { const k = name === 'run' ? 0.9 : 0.5, f = name === 'run' ? 11 : 7, s = Math.sin(t * f);
        legs[0].rotation.x = s * k; legs[1].rotation.x = -s * k; arms[0].rotation.x = -s * k; arms[1].rotation.x = s * k; body.position.y = Math.abs(Math.cos(t * f)) * 0.12; }
      if (name === 'reach') { arms[1].rotation.x = -1.4; arms[0].rotation.x = -0.6; body.rotation.x = 0.25; }
      if (name === 'cheer') { const w = Math.sin(t * 10) * 0.15; arms[0].rotation.set(0, 0, -2.6 + w); arms[1].rotation.set(0, 0, 2.6 - w); body.position.y = Math.abs(Math.sin(t * 6)) * 0.35; }
      if (name === 'throwUp') { arms[1].rotation.x = -2.8; arms[0].rotation.x = 0.3; body.rotation.y = -0.4; }
      if (name === 'throw') { arms[1].rotation.x = -1.2; arms[0].rotation.x = -0.3; body.rotation.y = 0.3; body.rotation.x = 0.15; }
      if (name === 'shock') { arms[0].rotation.set(-0.4, 0, -0.9); arms[1].rotation.set(-0.4, 0, 0.9); body.position.y = 0.1; }
      if (name === 'sit') { legs.forEach(l => l.rotation.x = -1.57); body.position.y = -0.6; }
      if (name === 'crawl') { body.rotation.x = 1.25; body.position.set(0, 0.95, -1.2); head.rotation.x = -1.1; const s = Math.sin(t * 9);
        arms[0].rotation.x = -1.3 + s * 0.4; arms[1].rotation.x = -1.3 - s * 0.4; legs[0].rotation.x = -1.0 + s * 0.3; legs[1].rotation.x = -1.0 - s * 0.3; }
      if (name === 'hold') { arms[1].rotation.x = -0.9; }
    },
  };
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return fig;
}

// ---------- the dog (brick-built) ----------
export function brickDog() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const B = plastic(COL.dtan), D = plastic(COL.brown), W = plastic(COL.cream), K = plastic(COL.black);
  const torso = box(3.2, 1.4, 1.6, B); torso.position.set(0, 1.9, 0); body.add(torso);
  const chest = box(0.3, 1.0, 1.2, W); chest.position.set(1.55, 1.8, 0); body.add(chest);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const s = new THREE.Mesh(studGeo, B); s.position.set(-1 + i, 2.69, -0.4 + j * 0.8); body.add(s); }
  const legs = [[1.1, 0.5], [1.1, -0.5], [-1.1, 0.5], [-1.1, -0.5]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 1.4, z); const l = box(0.55, 1.4, 0.55, B); l.position.y = -0.7; const paw = box(0.62, 0.22, 0.7, W); paw.position.set(0.05, -1.3, 0); p.add(l, paw); body.add(p); return p; });
  const head = new THREE.Group(); head.position.set(1.7, 2.6, 0); body.add(head);
  const hb = box(1.4, 1.3, 1.4, B); hb.position.set(0.3, 0.35, 0); head.add(hb);
  const snout = box(0.8, 0.6, 0.9, W); snout.position.set(1.15, 0.1, 0); head.add(snout);
  const nose = box(0.3, 0.3, 0.4, K); nose.position.set(1.6, 0.3, 0); head.add(nose);
  const eyes = [-0.36, 0.36].map(z => { const e = cyl(0.16, 0.1, K, 12); e.rotation.z = Math.PI / 2; e.position.set(1.02, 0.65, z); head.add(e); return e; });
  const ears = [-0.62, 0.62].map(z => { const e = box(0.5, 0.8, 0.22, D); e.position.set(0.1, 0.75, z); e.rotation.x = z > 0 ? 0.5 : -0.5; head.add(e); return e; });
  const tail = new THREE.Group(); tail.position.set(-1.6, 2.3, 0); const tl = cyl(0.16, 1.0, D, 10); tl.position.y = 0.45; tail.add(tl); tail.rotation.z = 0.7; body.add(tail);
  const remote = new THREE.Group(); const rb = box(0.5, 0.2, 1.0, plastic(COL.dgrey)); remote.add(rb);
  const led = cyl(0.11, 0.08, plastic('#ff3030', { emissive: '#ff2020', ei: 2 }), 10); led.position.set(0, 0.13, 0.3); remote.add(led);
  const bt = cyl(0.1, 0.08, plastic(COL.lgreen), 10); bt.position.set(0, 0.13, -0.1); remote.add(bt);
  remote.visible = false; remote.position.set(1.9, 2.05, 0); body.add(remote);
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const dog = { root, body, head, legs, eyes, tail, remote, led,
    pose(name, t = 0) {
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); legs.forEach(l => l.rotation.set(0, 0, 0));
      eyes.forEach(e => e.scale.set(1, 1, 1)); tail.rotation.set(0, 0, 0.7 + Math.sin(t * 12) * 0.35); remote.visible = false;
      if (name === 'sit') { body.rotation.z = 0.35; body.position.set(0.3, -0.25, 0); legs[2].rotation.z = 1.2; legs[3].rotation.z = 1.2; head.rotation.z = -0.3; }
      if (name === 'walk') { const s = Math.sin(t * 10) * 0.5; legs[0].rotation.z = s; legs[3].rotation.z = s; legs[1].rotation.z = -s; legs[2].rotation.z = -s; body.position.y = Math.abs(Math.cos(t * 10)) * 0.08; }
      if (name === 'press') { body.rotation.z = 0.35; body.position.set(0.3, -0.25, 0); legs[2].rotation.z = 1.2; legs[3].rotation.z = 1.2; head.rotation.z = -0.15; legs[0].rotation.z = 1.1 + Math.abs(Math.sin(t * 9)) * 0.25; remote.visible = true; remote.position.set(2.0, 1.55, 0.4); }
      if (name === 'lie' || name === 'wink') { body.position.y = -1.05; legs.forEach((l, i) => l.rotation.z = i < 2 ? 1.4 : -1.4); head.rotation.z = -0.1; tail.rotation.z = 1.4 + Math.sin(t * 8) * 0.25; }
      if (name === 'wink') eyes[1].scale.set(1, 1, 0.15), eyes[1].scale.x = 0.25;
    },
  };
  return dog;
}

// ---------- food & props ----------
export function foodMesh(kind) {
  const g = new THREE.Group(); const add = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  if (kind === 'chicken') { const m = add(new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), plastic(COL.orange)), 0, 0.5); m.scale.set(1.2, 0.85, 1); const b = add(cyl(0.14, 0.8, plastic(COL.cream)), 0.9, 0.5); b.rotation.z = Math.PI / 2; add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), plastic(COL.cream)), 1.32, 0.58); add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), plastic(COL.cream)), 1.32, 0.42); }
  if (kind === 'bread') { const m = add(box(1.4, 0.55, 0.9, plastic(COL.gold)), 0, 0.3); const t = add(cyl(0.45, 1.4, plastic(COL.orange), 16), 0, 0.55); t.rotation.z = Math.PI / 2; t.scale.set(1, 1, 0.9); }
  if (kind === 'lumpia') { const m = add(cyl(0.22, 1.5, plastic(COL.gold), 14), 0, 0.25); m.rotation.z = Math.PI / 2; }
  if (kind === 'rice') { const m = add(new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 12, 0, 6.3, 0, 1.6), plastic(COL.white)), 0, 0); }
  if (kind === 'hotdog') { const m = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.1, 6, 12), plastic(COL.red)), 0, 0.25); m.rotation.z = Math.PI / 2; }
  if (kind === 'fish') { const m = add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12), plastic(COL.grey)), 0, 0.35); m.scale.set(1.6, 0.6, 0.7); const t = add(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.6, 4), plastic(COL.dgrey)), -0.95, 0.35); t.rotation.z = -Math.PI / 2; add(cyl(0.07, 0.04, plastic(COL.black), 8), 0.55, 0.45, 0.28).rotation.x = Math.PI / 2; }
  if (kind === 'adobo') { add(cyl(0.75, 0.3, plastic(COL.white), 24, 0.55), 0, 0.15); for (let i = 0; i < 4; i++) add(box(0.4, 0.3, 0.4, plastic(COL.brown)), Math.cos(i * 1.6) * 0.3, 0.4, Math.sin(i * 1.6) * 0.3).rotation.y = i; }
  if (kind === 'lechon') { for (let i = 0; i < 3; i++) { add(box(0.55, 0.45, 0.6, plastic(COL.orange)), -0.6 + i * 0.6, 0.23, 0); add(box(0.55, 0.12, 0.6, plastic(COL.gold)), -0.6 + i * 0.6, 0.51, 0); } }
  if (kind === 'bone') { add(cyl(0.12, 1.1, plastic(COL.white), 10), 0, 0.15).rotation.z = Math.PI / 2; for (const x of [-0.55, 0.55]) for (const z of [-0.12, 0.12]) add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), plastic(COL.white)), x, 0.15, z); }
  if (kind === 'slipper') { add(box(1.3, 0.15, 0.6, plastic(COL.blue)), 0, 0.08); const s = add(box(0.15, 0.3, 0.5, plastic(COL.red)), 0.2, 0.25); s.rotation.y = 0.3; }
  return g;
}
export function table(w = 10, d = 4, h = 3.2) {
  const g = new THREE.Group();
  const cloth = canvasTex(512, 256, (c, W, H) => { const n = 16; for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#f2f2ee' : '#c91a1a'; c.fillRect(i * W / n, j * H / 8, W / n + 1, H / 8 + 1); } });
  cloth.wrapS = cloth.wrapT = THREE.RepeatWrapping;
  const cm = plastic('#ffffff', { map: cloth, rough: 0.6 }); cm.color = new THREE.Color('#ffffff');
  const top = box(w, 0.4, d, cm); top.position.y = h; g.add(top);
  const skirtF = box(w, 0.7, 0.1, cm); skirtF.position.set(0, h - 0.5, d / 2 + 0.02); g.add(skirtF);
  for (const [x, z] of [[-w / 2 + 0.5, -d / 2 + 0.5], [w / 2 - 0.5, -d / 2 + 0.5], [-w / 2 + 0.5, d / 2 - 0.5], [w / 2 - 0.5, d / 2 - 0.5]]) { const l = box(0.6, h, 0.6, plastic(COL.brown)); l.position.set(x, h / 2, z); g.add(l); }
  return g;
}
export function kitchen() {
  const g = new THREE.Group();
  const floorTex = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, W, H); c.fillStyle = '#c9a77a'; c.fillRect(0, 0, W / 2, H / 2); c.fillRect(W / 2, H / 2, W / 2, H / 2); });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(8, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), plastic('#ffffff', { map: floorTex, rough: 0.5 })); floor.material.color = new THREE.Color('#ffffff'); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const wt = brickWallTex('#2d4a7c', '#22365c'); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 4);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), plastic('#ffffff', { map: wt, rough: 0.55 })); wall.material.color = new THREE.Color('#ffffff'); wall.position.set(0, 10, -6); wall.receiveShadow = true; g.add(wall);
  const base = box(40, 0.8, 0.4, plastic(COL.brown)); base.position.set(0, 0.4, -5.8); g.add(base);
  // window
  const sky = canvasTex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1633'); gr.addColorStop(1, '#2a3f78'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(70, 70, 30, 0, 7); c.fill(); c.fillStyle = '#16224a'; c.beginPath(); c.arc(84, 62, 26, 0, 7); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 18; i++) c.fillRect((i * 97) % W, (i * 53) % H, 3, 3); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), new THREE.MeshBasicMaterial({ map: sky })); win.position.set(-6, 8, -5.9); g.add(win);
  const fr = plastic(COL.white); for (const [w, h, x, y] of [[5.6, 0.4, -6, 10.1], [5.6, 0.4, -6, 5.9], [0.4, 4.6, -8.7, 8], [0.4, 4.6, -3.3, 8], [0.25, 4, -6, 8], [5, 0.25, -6, 8]]) { const b = box(w, h, 0.4, fr); b.position.set(x, y, -5.8); g.add(b); }
  // fridge
  const fz = box(4, 9, 3, plastic('#dfe4ea')); fz.position.set(9, 4.5, -4.2); g.add(fz); const fl = box(4.05, 0.08, 3.05, plastic(COL.grey)); fl.position.set(9, 6.2, -4.2); g.add(fl);
  for (const y of [7.6, 4.6]) { const h = box(0.25, 1.4, 0.25, plastic(COL.grey)); h.position.set(7.4, y, -2.6); g.add(h); }
  // shelf with jars
  const sh = box(6, 0.3, 1.2, plastic(COL.brown)); sh.position.set(2, 9, -5.3); g.add(sh);
  [COL.red, COL.yellow, COL.green, COL.white].forEach((c, i) => { const j = brick(1, 1, 3, c); j.position.set(-0.2 + i * 1.5, 9.15, -5.3); g.add(j); });
  // clock
  const ct = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = '#1b1b1d'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.moveTo(128, 128); c.lineTo(190, 128); c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillStyle = '#1b1b1d'; c.fillRect(128 + Math.cos(a) * 105 - 5, 128 + Math.sin(a) * 105 - 5, 10, 10); } });
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 32), [plastic(COL.red), new THREE.MeshPhysicalMaterial({ map: ct, roughness: 0.3, clearcoat: 0.6 }), plastic(COL.red)]);
  clock.rotation.x = Math.PI / 2; clock.position.set(2, 12, -5.8); g.add(clock);
  return g;
}
