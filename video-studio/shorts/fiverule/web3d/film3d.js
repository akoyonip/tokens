// Ang Five-Minute Rule — toy-brick 3D version. Same timeline, beats and word cues as the pixel film.
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { minifig, brickDog, foodMesh, kitchen, table, brick, baseplate, plastic, COL, canvasTex } from './bricks.js';

const W = 1080, H = 1920;
let TL, shots, starts = [], base = [], total = 0, CUR = 0;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3), eio = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = (t, s = 2.2) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const hash = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
function wt(j, word) { const si = base[CUR] + j, c = TL.cues.filter(c => c.s === si); const k = word ? c.find(c => c.text.toLowerCase().includes(word)) : c[0]; return (k || c[0]).t0 - starts[CUR]; }
const send = j => TL.sents[base[CUR] + j].t1 - starts[CUR];
// fall with a bounce: returns height
function fallY(t, t0, y0, y1, d = 0.4) { if (t < t0) return y0; const u = (t - t0) / d; if (u < 1) return y0 + (y1 - y0) * u * u; const v = (t - t0 - d) / 0.3; return v < 1 ? y1 + 0.5 * Math.sin(Math.PI * v) : y1; }

// ---------- world ----------
let scene, cam, sun, hemi, spot, R, glowL;
const fig = {}, food = {}; let dog, kit, tbl, stool, stage, voidSet, bones = [], eyesGlow, stink = [];
export function setup(tl, renderer) {
  TL = tl; shots = tl.shots; let t = 0, n = 0; for (const s of shots) { starts.push(t); base.push(n); t += s.dur; n += s.opts.beats.length; } total = t;
  R = renderer; scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  hemi = new THREE.HemisphereLight('#cfe0ff', '#6b4a2a', 0.8); scene.add(hemi);
  sun = new THREE.DirectionalLight('#fff1d6', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
  spot = new THREE.SpotLight('#fff4dc', 0, 40, 0.42, 0.5, 1); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
  glowL = new THREE.PointLight('#ffb347', 0, 8, 2); scene.add(glowL);
  cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 300);
  kit = kitchen(); scene.add(kit); tbl = table(10, 4); tbl.position.set(-1, 0, -2); scene.add(tbl);
  stool = brick(2, 2, 2, COL.brown); scene.add(stool);
  for (const w of ['tatay', 'nanay', 'migs', 'ella']) { fig[w] = minifig(w); scene.add(fig[w].root); }
  dog = brickDog(); scene.add(dog.root);
  eyesGlow = new THREE.Group(); for (const z of [-0.36, 0.36]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd84a', fog: false })); e.position.set(1.09, 0.65, z); eyesGlow.add(e); } dog.head.add(eyesGlow);
  for (const k of ['chicken', 'bread', 'lumpia', 'rice', 'hotdog', 'fish', 'adobo', 'lechon', 'slipper', 'chicken2']) { food[k] = foodMesh(k.replace('2', '')); scene.add(food[k]); }
  food.breadRot = foodMesh('bread'); food.breadRot.traverse(o => { if (o.isMesh) o.material = plastic('#6f9a3a'); }); scene.add(food.breadRot);
  for (let i = 0; i < 16; i++) { const b = foodMesh('bone'); b.position.set(3.6 + hash(i, 7) * 5, 0, -0.6 + hash(i, 9) * 3.2); b.rotation.y = hash(i) * 6; scene.add(b); bones.push(b); }
  for (let i = 0; i < 6; i++) { const s = brick(1, 1, 1, '#8cc63f', false); s.scale.setScalar(0.4); scene.add(s); stink.push(s); }
  // character-select stage at x=100
  stage = new THREE.Group(); stage.position.x = 100; const bp = baseplate(24, 10, COL.green); stage.add(bp);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1d5c'); gr.addColorStop(1, '#7d4ab3'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  bd.position.set(0, 10, -8); stage.add(bd); scene.add(stage);
  // void set at x=-100 (spotlit)
  voidSet = new THREE.Group(); voidSet.position.x = -100; const vp = baseplate(24, 14, '#3a3d44'); voidSet.add(vp); scene.add(voidSet);
}
export const DUR = () => total;

function look(px, py, pz, tx, ty, tz, fov = 34) { cam.position.set(px, py, pz); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tx, ty, tz); }
function lights(mode, cx = 0) {
  scene.background = new THREE.Color({ night: '#14203d', dim: '#0d1426', dark: '#05070d', void: '#050506', stage: '#2a1d5c' }[mode]);
  const L = { night: [0.75, 2.2, 0.45], dim: [0.35, 1.1, 0.22], dark: [0.06, 0.25, 0.04], void: [0.04, 0, 0.08], stage: [0.9, 2.4, 0.5] }[mode];
  scene.fog = null; hemi.intensity = L[0]; sun.intensity = L[1]; scene.environmentIntensity = L[2]; spot.intensity = 0; glowL.intensity = 0;
  sun.position.set(cx + 6, 16, 12); sun.target.position.set(cx, 0, 0);
}
function reset() {
  for (const k in fig) { fig[k].root.visible = false; fig[k].root.position.set(0, 0, 0); fig[k].root.rotation.set(0, 0, 0); fig[k].root.scale.setScalar(1); fig[k].pose('stand'); fig[k].setFace('n'); }
  dog.root.visible = false; dog.root.position.set(0, 0, 0); dog.root.rotation.set(0, 0, 0); dog.root.scale.setScalar(1); eyesGlow.visible = false;
  for (const k in food) { food[k].visible = false; food[k].rotation.set(0, 0, 0); food[k].scale.setScalar(1); }
  bones.forEach(b => b.visible = false); stink.forEach(s => s.visible = false); stool.visible = false;
  kit.visible = tbl.visible = true; tbl.scale.x = 1; stage.visible = voidSet.visible = false;
}
const put = (o, x, y, z, ry = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.y = ry; return o; };
const handPos = (f, i = 1) => { const v = new THREE.Vector3(); f.hands[i].getWorldPosition(v); return v; };
function proj(x, y, z) { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

// ---------- 2D overlay ----------
let g;
function rrect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function toy(str, x, y, size, fill = '#f5c518', o = {}) {
  g.save(); g.font = `${size}px Toy`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; const k = o.k ?? 1;
  g.translate(x, y); g.scale(k, k); g.rotate(o.rot || 0); const d = Math.max(3, size * 0.07);
  g.lineJoin = 'round'; g.lineWidth = size * 0.2; g.strokeStyle = o.edge || '#1b1b1d';
  for (let i = d; i > 0; i -= 2) { g.fillStyle = o.side || '#9a2a12'; g.strokeText(str, i * 0.6, i); g.fillText(str, i * 0.6, i); }
  g.strokeText(str, 0, 0); g.fillStyle = fill; g.fillText(str, 0, 0);
  g.globalAlpha = 0.35; g.fillStyle = '#ffffff'; g.save(); g.beginPath(); g.rect(-2000, -size * 0.55, 4000, size * 0.32); g.clip(); g.fillText(str, 0, 0); g.restore(); g.restore();
}
function label(str, x, y, size = 40, col = '#ffffff', align = 'center', weight = 700) { g.save(); g.font = `${weight} ${size}px Jost`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = '#1b1b1d'; g.strokeText(str, x, y); g.fillStyle = col; g.fillText(str, x, y); g.restore(); }
function plate(x, y, w, h, fill = '#1f5fbf', studs = true) {
  g.save(); g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowOffsetY = 10; g.shadowBlur = 18; g.fillStyle = fill; rrect(x, y, w, h, 22); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,0.16)'; rrect(x + 6, y + 6, w - 12, 18, 9); g.fill(); g.lineWidth = 5; g.strokeStyle = '#1b1b1d'; rrect(x, y, w, h, 22); g.stroke();
  if (studs) for (let sx = x + 40; sx < x + w - 30; sx += 70) { g.fillStyle = fill; rrect(sx, y - 16, 44, 20, 8); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(sx + 8, y - 12, 20, 5); }
}
const fmt = s => { s = Math.floor(clamp(s, 0, 300)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function timer(x, y, sec, t, o = {}) {
  const col = o.pause ? '#7fd3ff' : sec < 120 ? '#7ee07e' : sec < 240 ? '#ffd23f' : '#ff4a3d', flash = sec >= 300 && Math.floor(t * 6) % 2;
  const k = o.pop ?? 1; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = flash ? '#c91a1a' : '#16181d'; g.strokeStyle = '#1b1b1d'; g.lineWidth = 6; rrect(-110, -64, 220, 88, 20); g.fill(); g.stroke();
  g.fillStyle = '#2b2f38'; rrect(-96, -52, 192, 64, 12); g.fill();
  for (const sx of [-60, 30]) { g.fillStyle = flash ? '#c91a1a' : '#16181d'; rrect(sx - 10, -82, 30, 20, 6); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-14, 24); g.lineTo(14, 24); g.lineTo(0, 44); g.closePath(); g.fillStyle = flash ? '#c91a1a' : '#16181d'; g.fill();
  g.font = '700 56px Jost'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.pause) { g.fillStyle = col; g.fillRect(-26, -42, 16, 44); g.fillRect(10, -42, 16, 44); }
  else { g.fillStyle = flash ? '#ffffff' : col; g.shadowColor = col; g.shadowBlur = 12; g.fillText(fmt(sec), 0, -18); }
  g.restore();
}
function spark(x, y, t, s = 1, col = '#fff3a0') { const k = (Math.sin(t * 9 + x) * 0.5 + 0.5) * s; g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 8 * k : 34 * k, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); }
function burst(x, y, t, t0, col = '#ffffff') { const u = (t - t0) / 0.4; if (u < 0 || u > 1) return; g.save(); g.globalAlpha = 1 - u; g.strokeStyle = col; g.lineWidth = 10; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r0 = 40 + u * 60, r1 = 70 + u * 110; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke(); } g.restore(); }
function stamp(str, x, y, t, t0, size = 130, fill = '#ff3b2f') { if (t < t0) return; const u = t - t0; toy(str, x, y, size, fill, { k: u < 0.18 ? lerp(1.8, 1, eo(u / 0.18)) : 1, rot: -0.06, side: '#5a0c0c' }); }
function arrowR(x, y, s, col) { g.fillStyle = col; g.strokeStyle = '#1b1b1d'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 1.2, y); g.lineTo(x, y + s); g.closePath(); g.fill(); g.stroke(); }

// ---------- scenes ----------
const S = {};
S.title = (t, s) => {
  const b = s.opts.beats; lights('night'); const z = lerp(26, 21, eio(seg(t, 0, s.dur)));
  look(1.5, 6.4, z, 0.5, 4.6, -2);
  const fT = b[2] + 0.7, u = seg(t, fT, fT + 0.35);
  const c = put(food.chicken, lerp(2.5, 4.2, u), fallY(t, fT, 3.42, 0, 0.35), lerp(-1.6, 1.2, u)); c.rotation.z = t > fT ? Math.min(t - fT, 0.35) * 6 : 0;
  if (t < fT) { glowL.intensity = 6 + Math.sin(t * 5) * 2; glowL.position.set(2.5, 4.5, -0.5); }
  return () => {
    const y0 = 420 - (t < 0.55 ? 40 * Math.sin(Math.PI * t / 0.55) : 0);
    toy('ANG', 540, y0 - 110, 70, '#ffffff', { side: '#7a7a7a' }); toy('FIVE-MINUTE', 540, y0, 118); toy('RULE', 540, y0 + 150, 190);
    const [cx, cy] = proj(c.position.x, c.position.y + 1.2, c.position.z);
    if (t < fT) { spark(cx - 80, cy - 40, t); spark(cx + 90, cy - 10, t + 1, 0.7); }
    burst(cx, cy + 40, t, fT + 0.35); if (t > fT + 0.5) timer(cx, cy - 70, t - fT - 0.5, t, { pop: back(seg(t, fT + 0.5, fT + 0.75)) });
    if (t < b[2] && Math.floor(t * 2) % 2 === 0) label('PRESS START', 540, 1080, 58, '#ffffff');
  };
};
S.world = (t, s) => {
  const b = s.opts.beats; lights('night'); tbl.visible = false; look(0, 2.4, 10.5 - t * 0.08, 0, 1.9, 0, 30);
  const fall = b[0] + 0.5, tA = wt(0, 'timer'), tGO = Math.max(wt(2, 'over'), b[2] + 0.9);
  let sec = 0; if (t > tA) sec = t < b[2] ? lerp(0, 150, eo(seg(t, tA, b[2]))) : lerp(150, 300, Math.pow(seg(t, b[2], tGO), 1.6));
  const rot = t > tGO + 0.1, br = rot ? food.breadRot : food.bread;
  if (t > fall) { put(br, 0, fallY(t, fall, 9, 0, 0.45), 0, 0.3); br.rotation.x = t < fall + 0.45 ? (t - fall) * 4 : 0; }
  if (rot) stink.forEach((p, i) => { const u = ((t - tGO) * 0.6 + i / 6) % 1; put(p, -0.6 + (i % 3) * 0.6 + Math.sin(u * 6 + i) * 0.2, 0.8 + u * 2.6, 0.2); p.scale.setScalar(0.4 * (1 - u)); });
  return () => {
    toy('TUTORIAL', 540, 290, 64, '#7fd3ff', { side: '#1b4a7a' });
    plate(110, 360, 860, 130, '#1b2a4a', false);
    const bx = 150, bw = 780; [['#7ee07e', 0, 0.4], ['#ffd23f', 0.4, 0.8], ['#ff4a3d', 0.8, 1]].forEach(([c, a, z]) => { g.fillStyle = c; g.fillRect(bx + a * bw, 390, (z - a) * bw, 34); });
    g.lineWidth = 5; g.strokeStyle = '#1b1b1d'; g.strokeRect(bx, 390, bw, 34);
    label('0:00', bx, 456, 36, '#ffffff', 'left'); label('5:00', bx + bw, 456, 36, '#ff6a5d', 'right');
    if (t > tA) { const px = bx + bw * sec / 300; g.fillStyle = '#fff'; g.fillRect(px - 4, 378, 8, 58); arrowR(px - 12, 448, 0, '#fff'); }
    const [x, y] = proj(0, 1.9, 0); burst(x, y + 120, t, fall + 0.45);
    if (t > tA) timer(x, y - 40, sec, t, { pop: back(seg(t, tA, tA + 0.25)) });
    if (t > b[1] && t < b[2] + 0.2) toy('LIGTAS!', 540, 620, 110, '#7ee07e', { side: '#1d5a1d' });
    if (t > tGO) stamp('GAME OVER', 540, 620, t, tGO, 130);
  };
};
const CARD = { tatay: ['TATAY', [['BILIS', 1], ['TIBAY', 5]], '#1f5fbf'], nanay: ['NANAY', [['ASINTA', 5], ['BILIS', 3]], '#b0407a'], migs: ['KUYA MIGS', [['BILIS', 5], ['GUTOM', 5]], '#c91a1a'], ella: ['ELLA', [['LIIT', 5], ['SILIP', 4]], '#2aa198'] };
const ORDER = ['tatay', 'nanay', 'migs', 'ella'];
S.family = (t, s) => {
  const b = s.opts.beats; lights('stage', 100); kit.visible = tbl.visible = false; stage.visible = true;
  let sel = -1, st = 0; for (let i = 1; i <= 4; i++) if (t >= b[i] - 0.1) { sel = i - 1; st = b[i] - 0.1; }
  const X = [-4.8, -1.6, 1.6, 4.8];
  ORDER.forEach((w, i) => { const f = fig[w], ap = b[0] + 0.3 + i * 0.22; if (t < ap) return; put(f.root, 100 + X[i], 0, 0); f.root.scale.setScalar(Math.max(0.01, back(seg(t, ap, ap + 0.3))));
    if (sel === i) { f.pose('cheer', t - st); f.setFace('happy'); } else f.pose('stand'); });
  // camera: wide, then glides to each pick
  const wide = [100, 4, 33, 100, 2.4, 0], pick = i => [100 + X[i] * 0.9, 3.6, 15, 100 + X[i], 3.0, 0];
  let c = wide; if (sel >= 0) { const prev = sel === 0 ? wide : pick(sel - 1), nx = pick(sel), k = eio(seg(t, st, st + 0.5)); c = prev.map((v, j) => lerp(v, nx[j], k)); }
  look(...c, 32);
  return () => {
    if (sel < 0) toy('PUMILI NG KAKAMPI', 540, 330, 86, '#ffd23f', { side: '#5a3a00' });
    else { const [name, stats, col] = CARD[ORDER[sel]], k = back(seg(t, st, st + 0.3));
      g.save(); g.translate(540, 420); g.scale(k, k); g.translate(-540, -420);
      plate(150, 270, 780, 230, col); toy(name, 540, 320, 76, '#ffffff', { side: '#333' });
      stats.forEach(([lab, v], j) => { label(lab, 220, 395 + j * 60, 42, '#ffffff', 'left'); for (let p = 0; p < 5; p++) { g.fillStyle = p < v ? '#ffd23f' : 'rgba(0,0,0,0.35)'; rrect(480 + p * 82, 374 + j * 60, 66, 42, 10); g.fill(); g.lineWidth = 4; g.strokeStyle = '#1b1b1d'; g.stroke(); } });
      g.restore(); }
  };
};
S.battle = (t, s) => {
  const b = s.opts.beats; lights('night'); tbl.scale.x = 0.65; look(7.2, 4.8, 18.5, 0.6, 1.9, -1.2, 34);
  const tFall = wt(0, 'lumpia') + 0.2, tRun = b[1] - 0.1, tGot = b[1] + 0.5;
  put(fig.tatay.root, -3.0, 0, -3.6); put(fig.nanay.root, -1.1, 0, -3.6); put(stool, 0.9, 0, -3.6); put(fig.ella.root, 0.9, 0.8, -3.6);
  fig.tatay.setFace(t > tGot ? 'happy' : 'n'); fig.nanay.setFace(t > tFall && t < tGot ? 'shock' : 'n'); fig.ella.setFace(t > tFall && t < tGot ? 'shock' : 'happy');
  if (t > tFall && t < tGot) { fig.nanay.pose('shock'); fig.ella.pose('shock'); }
  const m = fig.migs; let mx = 5.4;
  if (t > tRun) { const u = seg(t, tRun, tGot - 0.1); mx = lerp(5.4, 3.9, eo(u)); m.pose(u < 1 ? 'run' : 'reach', t); }
  put(m.root, mx, 0, 1.2, -Math.PI / 2); if (t > tGot + 0.3) { m.root.rotation.y = -0.3; m.pose('cheer', t); m.setFace('happy'); }
  const u = seg(t, tFall, tFall + 0.35), l = food.lumpia;
  if (t < tGot) { put(l, lerp(1.4, 2.8, u), fallY(t, tFall, 3.42, 0, 0.35), lerp(-1.4, 1.2, u)); l.rotation.y = u * 2; }
  else { scene.updateMatrixWorld(); const h = handPos(m); put(l, h.x, h.y - 0.15, h.z); l.rotation.set(0, 0, Math.PI / 2); }
  return () => {
    const [lx, ly] = proj(l.position.x, l.position.y, l.position.z); burst(lx, ly, t, tFall + 0.35);
    if (t > tFall + 0.35) { const [tx, ty] = t < tGot ? proj(2.8, 1.6, 1.2) : proj(2.2, 3.6, 1.2); timer(tx, ty, t < tGot ? 4 * seg(t, tFall + 0.35, tGot) : 4, t, { pop: back(seg(t, tFall + 0.35, tFall + 0.6)) }); }
    if (t > tGot && t < tGot + 0.9) toy('LIGTAS!', 760, 760, 90, '#7ee07e', { side: '#1d5a1d' });
    plate(60, 270, 300, 90, '#c91a1a', false); label('HAPUNAN 1', 210, 315, 44);
    if (t > tFall + 0.6 && t < tGot + 0.3) { plate(640, 290, 380, 280, '#1b2a4a'); ['DAMPOT', 'TAKBO', 'IHIP'].forEach((x, i) => label(x, 730, 350 + i * 80, 54, i === 0 ? '#ffd23f' : '#ffffff', 'left'));
      if (Math.floor(t * 4) % 2 || t > tRun - 0.3) arrowR(680, 350, 20, '#ffd23f'); }
    if (t > b[2] - 0.1) { const k = back(seg(t, b[2] - 0.1, b[2] + 0.2)); g.save(); g.translate(540, 430); g.scale(k, k); g.translate(-540, -430);
      plate(170, 330, 740, 200, '#f5c518'); toy('ITEM GET!', 540, 390, 78, '#ffffff', { side: '#9a6a00' }); label('LUMPIA', 540, 475, 56, '#1b1b1d', 'center'); g.restore();
      spark(220, 340, t); spark(880, 500, t + 0.5); }
  };
};
S.escalate = (t, s) => {
  const b = s.opts.beats;
  if (t < b[1] - 0.1) {
    lights('stage', 100); kit.visible = tbl.visible = false; stage.visible = true; look(100, 3, 12, 100, 1.6, 0, 32);
    ['rice', 'hotdog', 'chicken2'].forEach((k, i) => { const f = put(food[k], 97 + i * 3, 1.2 + Math.sin(t * 3 + i) * 0.3, 0, t * 1.5 + i); f.scale.setScalar(1.6); });
    return () => { const k = back(seg(t, 0.1, 0.45)); g.save(); g.translate(540, 560); g.scale(k, k); toy('STAGE 2', 0, 0, 170); g.restore(); label('BAWAT HAPUNAN, LABAN!', 540, 720, 56); };
  }
  lights('night');
  const P = t < b[2] - 0.1 ? 0 : t < b[3] - 0.1 ? 1 : 2, u = t - [b[1], b[2], b[3]][P] + 0.1, tT = wt(3, 'ibato') - (b[3] - 0.1);
  let tx = 0, ty = 2, tz = 0, sec = 0, pause = false, done = false;
  if (P === 0) { look(-2.6, 3.2, 20, -2.6, 1.8, 0, 32); const f = fig.tatay, k = seg(u, 0.2, 1.4); put(f.root, lerp(-6, -2.3, k), 0, 0, Math.PI / 2); f.pose(k < 1 ? 'walk' : 'reach', u * 0.6); if (u > 1.6) f.setFace('happy');
    put(food.rice, 0, 0, 0); sec = 3 * seg(u, 0.1, 1.4); done = u > 1.4; tx = 0; ty = 1.9; }
  if (P === 1) { look(-2.6, 2.6, 14, -2.6, 1.2, 0, 32); const f = fig.ella, k = seg(u, 0.1, 0.9); put(f.root, lerp(-6, -1.4, k), 0, 0, Math.PI / 2); f.pose('crawl', u); if (u > 1) f.setFace('happy');
    put(food.hotdog, 0, 0, 0); sec = 2 * seg(u, 0.05, 0.9); done = u > 0.9; ty = 1.6; }
  if (P === 2) { look(-0.8, 3.6, 27, -0.8, 2.2, 0, 32); const f = fig.nanay; put(f.root, -4, 0, 0, Math.PI / 2); f.pose(u > tT - 0.25 && u < tT ? 'throwUp' : u >= tT && u < tT + 0.5 ? 'throw' : 'stand'); f.setFace(u > tT + 0.5 ? 'happy' : 'n');
    put(food.chicken2, 2.5, 0, 0); const v = seg(u, tT, tT + 0.45), sl = food.slipper;
    if (u > tT) { if (v < 1) { put(sl, lerp(-3.2, 2.5, v), 3.2 + Math.sin(v * Math.PI) * 2.2 - v * 0.6, 0); sl.rotation.z = v * 12; } else { put(sl, 1.6, fallY(u, tT + 0.45, 2.6, 0, 0.3), 0.6); sl.rotation.z = 0.3; } }
    pause = v >= 1; sec = pause ? 1 : seg(u, 0, tT + 0.45); tx = 2.5; ty = 2.6; }
  return () => {
    const [x, y] = proj(tx, ty, tz); timer(x, y, sec, t, { pause, pop: back(seg(u, 0, 0.25)) });
    const name = ['KANIN', 'HOTDOG', 'MANOK'][P]; plate(60, 270, 330, 90, '#1f5fbf', false); label(name, 225, 315, 46);
    if (done) toy(['0:03', '0:02'][P], 760, 330, 100, '#7ee07e', { side: '#1d5a1d' });
    if (P === 2) { burst(x, y, u, tT + 0.45, '#ffd23f'); if (pause) toy('PAUSE', 760, 330, 100, '#7fd3ff', { side: '#1b4a7a' }); }
    const tc = send(3) + 0.15; if (t > tc) stamp('COMBO x3!', 540, 620, t, tc, 140, '#ffd23f');
  };
};
S.problem = (t, s) => {
  const b = s.opts.beats; lights('dim'); tbl.scale.x = 0.65; look(-1, 4.2, 24, -1, 1.4, -1, 34);
  const fast = wt(1, 'bumibilis'), shock = t > fast, f0 = b[1] + 0.2, go = fast + 0.7;
  [['tatay', -3.7], ['nanay', -1.9], ['migs', -0.1], ['ella', 1.7]].forEach(([w, x]) => { put(fig[w].root, x, w === 'ella' ? 0.8 : 0, -3.6); if (shock) { fig[w].setFace('shock'); fig[w].pose('shock'); } });
  put(stool, 1.7, 0, -3.6);
  const sec0 = t < fast ? 2 * seg(t, f0 + 0.4, fast) : lerp(2, 300, Math.pow(seg(t, fast, go), 2));
  const F = [['fish', -3.8, f0], ['adobo', -1, wt(2, 'adobo') - 0.4], ['lechon', 1.8, wt(2, 'lechon') - 0.4]];
  const live = F.map(([k, x, t0]) => { if (t < t0) return null; const u = seg(t, t0, t0 + 0.35); put(food[k], x, fallY(t, t0, 3.42, 0, 0.35), lerp(-1.2, 1.4, u)); food[k].rotation.y = u * 1.5; return [x, t0]; });
  return () => {
    if (t < b[1]) { const [x, y] = proj(-1, 6.6, -3.6); toy('?', x, y - Math.abs(Math.sin(t * 4)) * 20, 140, '#ffffff', { side: '#666' }); }
    live.forEach((v, i) => { if (!v) return; const [x0, t0] = v, [x, y] = proj(x0, 0.6, 1.4), [tx, ty] = proj(x0, 2.4, 1.4);
      burst(x, y, t, t0 + 0.35); const sx = i === 0 ? sec0 : t < t0 + 0.4 ? 0 : lerp(0, 300, Math.pow(seg(t, t0 + 0.4, t0 + 0.9), 2));
      if (t > t0 + 0.35) timer(tx, ty, sx, t, { pop: 0.8 });
      if (i === 0 && t > fast && t < go) for (let j = 0; j < 3; j++) arrowR(tx + 100 + ((t * 600 + j * 50) % 150), ty - 20, 22, '#ffd23f');
      const tx2 = i === 0 ? go : t0 + 0.9; if (t > tx2) { const k = t - tx2 < 0.12 ? 1.5 : 1; g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = '#ff3b2f'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, -60); g.lineTo(60, 60); g.moveTo(60, -60); g.lineTo(-60, 60); g.stroke(); g.restore(); } });
    if (t > go && t < b[2]) stamp('GAME OVER', 540, 380, t, go, 130);
    if (t > b[3] - 0.1) { const k = back(seg(t, b[3] - 0.1, b[3] + 0.2)); g.save(); g.translate(540, 360); g.scale(k, k); g.translate(-540, -360); plate(190, 290, 700, 140, '#7a1717'); label('NAILIGTAS: 0 / 3', 540, 362, 64); g.restore(); }
  };
};
S.probe = (t, s) => {
  const b = s.opts.beats; lights('dark', -1); look(-0.4, 1.1, 14, -0.4, 1.3, -3, 40);
  sun.position.set(-8, 10, 10); hemi.intensity = 0.3; sun.intensity = 0.7; scene.environmentIntensity = 0.12; scene.fog = new THREE.Fog('#05070d', 15.2, 19.5);
  const f = fig.ella, k = eo(seg(t, 0.1, 1.4)); put(f.root, lerp(-7, -2.4, k), 0, -1.4, Math.PI / 2); f.pose('crawl', t < 1.4 ? t : 0); f.setFace(Math.floor(t * 8) % 24 === 0 ? 'happy' : 'n');
  const ap = b[0] + 1.6; if (t > ap) { put(dog.root, 3.0, 0.2, -5.0, -Math.PI * 0.8); dog.pose('lie', t); eyesGlow.visible = Math.floor(t * 6) % 10 !== 0; }
  const ex = send(0) + 0.3;
  return () => { if (t > ex) { const [x, y] = proj(f.root.position.x + 0.6, 3.2, -1.4); toy('!', x, y - (t - ex < 0.15 ? 20 : 0), 150, '#ffd23f'); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, W, H); };
};
S.twist = (t, s) => {
  const b = s.opts.beats; lights('void', -100); kit.visible = tbl.visible = false; voidSet.visible = true;
  spot.intensity = 300 * eo(seg(t, 0, 0.5)); spot.position.set(-99, 14, 5); spot.target.position.set(-100, 0, 0);
  look(-101.2, 4, 24 - t * 0.2, -101.2, 2.0, 0, 34);
  const tPress = b[1] + 0.2, tGO = wt(2, 'ligtas') - 0.2, tWalk = b[3] - 0.1, tGone = tWalk + 1.6, FX = -103.8;
  let x = -100.2, ry = -Math.PI / 3, pose = t > tPress && t < tWalk ? 'press' : 'sit';
  if (t > tWalk) { const u = seg(t, tWalk, tWalk + 0.7); x = lerp(-100.2, FX + 2.6, u); ry = Math.PI; pose = u < 1 ? 'walk' : 'sit';
    if (t > tWalk + 0.9) { x = lerp(FX + 2.6, -90, seg(t, tWalk + 0.9, tGone)); ry = 0; pose = 'walk'; } }
  put(dog.root, x, 0, 0, ry); dog.pose(pose, t);
  const fishOn = t < tWalk + 0.7; if (t > b[1]) { if (fishOn) put(food.fish, FX, 0, 1.2); else { scene.updateMatrixWorld(); const v = new THREE.Vector3(); dog.head.localToWorld(v.set(1.6, 0, 0)); put(food.fish, v.x, v.y - 0.3, v.z, ry); } }
  return () => {
    if (t > b[1] && fishOn) { const sec = t < tPress + 0.2 ? 3 : lerp(3, 300, Math.pow(seg(t, tPress + 0.2, tGO), 1.4)); const [fx, fy] = proj(FX, 2.2, 1.2); timer(fx, fy, sec, t, { pop: 0.85 }); if (t > tGO) label('GAME OVER', fx, fy - 110, 44, '#ff4a3d'); }
    if (t < b[1] + 0.1) { const k = back(seg(t, b[0] + 0.3, b[0] + 0.6)); if (k > 0.01) { g.save(); g.translate(540, 380); g.scale(k, k); g.translate(-540, -380); plate(230, 290, 620, 180, '#6b3f22'); toy('BANTAY', 540, 345, 92, '#ffd23f', { side: '#5a3a00' }); label('ASO  •  LV 98', 540, 425, 46); g.restore(); } }
    if (t > tPress && t < tGO + 0.3) { if (Math.floor(t * 4) % 2) { arrowR(170, 400, 48, '#ffd23f'); arrowR(240, 400, 48, '#ffd23f'); } toy('FAST', 650, 350, 100, '#ffd23f', { side: '#5a3a00' }); toy('FORWARD', 650, 470, 100, '#ffd23f', { side: '#5a3a00' }); }
    if (t > tWalk + 0.7 && t < tWalk + 1.5) { const [x2, y2] = proj(dog.root.position.x, 5, 0); toy('+1 ISDA', x2, y2, 80, '#7ee07e', { side: '#1d5a1d' }); }
  };
};
S.ending = (t, s) => {
  const b = s.opts.beats; lights('dim', 6); tbl.visible = false; look(6.2, 4.4, 22, 6.2, 1.4, 0, 34);
  bones.forEach(x => x.visible = true); const tw = send(1) + 0.35;
  put(dog.root, 5.8, 0.25, 0.6, -0.35); dog.pose(t > tw ? 'wink' : 'lie', t);
  return () => {
    const k = back(seg(t, 0.25, 0.55)); if (k > 0.01) { g.save(); g.translate(540, 420); g.scale(k, k); g.translate(-540, -420);
      plate(130, 280, 820, 330, '#1b2a4a'); toy('LEVEL UP!', 540, 345, 110);
      label(`BANTAY   LV ${t < 0.9 ? 98 : 99}`, 540, 435, 56);
      if (t > 1.2) label('BUSOG  +99', 540, 505, 44, '#7ee07e'); if (t > 1.6) label('BILIS NG TIMER  +99', 540, 560, 44, '#7ee07e'); g.restore();
      spark(170, 300, t); spark(910, 320, t + 0.4); }
    if (t > tw) { const [x, y] = proj(7.6, 3.4, 0.6); spark(x, y, t, 1.4); burst(x, y, t, tw, '#ffd23f'); }
  };
};
S.end = (t, s) => {
  lights('void', -100); kit.visible = tbl.visible = false; voidSet.visible = true; spot.intensity = 220; spot.position.set(-99, 12, 6); spot.target.position.set(-100, 0, 0);
  look(-100, 5, 26, -100, 5.6, 0, 34); put(dog.root, -100.2, 0, 0, -Math.PI / 2.4); dog.pose(Math.floor(t * 2) % 3 === 0 && t > 1.6 ? 'wink' : 'lie', t);
  return () => {
    const y = t < 0.45 ? lerp(-100, 430, (t / 0.45) ** 2) : 430; toy('GAME OVER?', 540, y, 140, '#ff4a3d', { side: '#5a0c0c' });
    if (t > 0.7) { if (Math.floor(t * 3) % 2) arrowR(330, 620, 26, '#ffffff'); label('CONTINUE', 570, 620, 70); }
    if (t > 1.2) { g.fillStyle = '#5b6066'; g.fillRect(260, 760, 560, 4); toy('Ctrl Alt Delight', 540, 850, 74, '#ffd23f', { side: '#5a3a00' }); }
  };
};

// ---------- captions (word by word) ----------
const WRAP = new Map();
function wrapLines(text) { if (WRAP.has(text)) return WRAP.get(text); g.font = '600 54px Jost'; const out = []; let cur = []; for (const w of text.split(' ')) { const tr = [...cur, w].join(' '); if (g.measureText(tr).width > 900 && cur.length) { out.push(cur); cur = [w]; } else cur.push(w); } if (cur.length) out.push(cur); WRAP.set(text, out); return out; }
function caption(T) {
  const S2 = TL.sents; let i = -1; for (let k = 0; k < S2.length; k++) if (S2[k].t0 - 0.05 <= T) i = k; if (i < 0) return;
  const sn = S2[i], nxt = S2[i + 1]; if (T > sn.t1 + 0.9 && (!nxt || T < nxt.t0 - 0.05)) return;
  const cs = TL.cues.filter(c => c.s === i); if (cs[0] && T < cs[0].t0 - 0.03) return; const lines = wrapLines(sn.text), h = 60 + lines.length * 70, y = 1190;
  plate(50, y, 980, h, 'rgba(22,26,40,0.9)'.replace('rgba(22,26,40,0.9)', '#161a28'));
  g.font = '600 54px Jost'; g.textBaseline = 'middle'; let n = 0;
  lines.forEach((ln, j) => { let x = 540 - g.measureText(ln.join(' ')).width / 2;
    ln.forEach(w => { const c = cs[n++], on = !c || T >= c.t0 - 0.02; g.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,0)'; if (on) { const pop = c ? eo(seg(T, c.t0 - 0.02, c.t0 + 0.1)) : 1; g.save(); g.globalAlpha = pop; g.fillText(w, x, y + 62 + j * 70 + (1 - pop) * 10); g.restore(); } x += g.measureText(w + ' ').width; }); });
}
// brick wipe between shots: rows of bricks slide across, cover the cut, slide off
function wipe(T) {
  for (let i = 1; i < starts.length; i++) {
    const k = (T - starts[i] + 0.3) / 0.6; if (k < 0 || k > 1) continue;
    const cols = ['#c91a1a', '#f5c518', '#1f5fbf', '#2f8f3a', '#ef7d1a', '#f2f2ee'];
    for (let r = 0; r < 12; r++) { const d = r * 0.025, a = clamp((k - d) / 0.42), z = clamp((k - 0.5 - d) / 0.42);
      const x0 = lerp(-1200, 0, eo(a)) + lerp(0, 1300, eio(z)), y = r * 160;
      for (let c = -1; c < 5; c++) { const x = x0 + c * 300 + (r % 2 ? 150 : 0), col = cols[(r * 3 + c + 6) % cols.length];
        g.fillStyle = col; g.fillRect(x, y, 296, 156); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, y + 140, 296, 16); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, y, 296, 10);
        for (const sx of [50, 125, 200]) { g.fillStyle = col; g.beginPath(); g.ellipse(x + sx + 22, y + 60, 30, 24, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(x + sx + 14, y + 52, 12, 7, 0, 0, 7); g.fill(); } } }
  }
}

export function renderFilm(T, renderer, ctx) {
  T = clamp(T, 0, total - 1e-3); let i = 0; while (i < shots.length - 1 && T >= starts[i + 1]) i++;
  CUR = i; reset(); const lt = T - starts[i]; const over = S[shots[i].scene](lt, shots[i]);
  renderer.render(scene, cam);
  g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); over && over();
  if (shots[i].scene !== 'end') caption(T); wipe(T);
}
