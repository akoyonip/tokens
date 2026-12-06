// Ang Five-Minute Rule — a 16-bit RPG-styled film on a 180x320 grid.
import { W, H, C, bind, R, P, disk, oval, line, box, gradV, ditherRect, blit, txt, txtW, seg, lerp, eo, back, hash, step, clamp, bayer } from './px.js';
import { person, portrait, dog, food, kitchen, table } from './cast.js';

let TL, shots, starts = [], base = [], total = 0;
export function setup(tl) {
  TL = tl; shots = tl.shots; let t = 0, n = 0;
  for (const s of shots) { starts.push(t); base.push(n); t += s.dur; n += s.opts.beats.length; }
  total = t;
}
export const DUR = () => total;

const fb = new OffscreenCanvas(W, H), fx = fb.getContext('2d');
const fa = new OffscreenCanvas(W, H), fax = fa.getContext('2d');
const XF = 0.4;
let SH = 0; // screen shake (native px) requested by a scene this frame

// ---------- small helpers ----------
let CUR = 0;
function wt(j, word) { // time (shot-local) a word in sentence j of the current shot starts
  const si = base[CUR] + j; const c = TL.cues.filter(c => c.s === si);
  const k = word ? c.find(c => c.text.toLowerCase().includes(word)) : c[0];
  return (k || c[0]).t0 - starts[CUR];
}
function send(j) { const s = TL.sents[base[CUR] + j]; return s.t1 - starts[CUR]; }
function drop(t, t0, y0, y1, d = 0.4) {
  if (t < t0) return y0; const u = (t - t0) / d; if (u < 1) return y0 + (y1 - y0) * u * u;
  const v = (t - t0 - d) / 0.25; return v < 1 ? y1 - Math.round(5 * Math.sin(Math.PI * v)) : y1;
}
function burst(x, y, t, t0, col = C.white) {
  const u = (t - t0) / 0.35; if (u < 0 || u > 1) return; const r = 3 + u * 11 | 0;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; R(x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 2, 2, col); }
}
function sparkle(x, y, t, col = C.gold) { const f = step(t, 6) % 3; if (f === 0) P(x, y, col); else { R(x - f, y, f * 2 + 1, 1, col); R(x, y - f, 1, f * 2 + 1, col); } }
function stamp(str, x, y, t, t0, col = C.red, size = 16) {
  if (t < t0) return; const u = t - t0; if (u < 0.1) SH = 2;
  txt(str, x, y, col, { size, bold: true, align: 'center', outline: C.ink, shadow: C.black, k: u < 0.1 ? 2 : 1 });
}
function tri(x, y, col, h = 7) { for (let i = 0; i < h; i++) { const w = Math.min(i, h - 1 - i) + 1; R(x, y + i, w, 1, col); } }
function triDown(x, y, col) { for (let i = 0; i < 4; i++) R(x + i, y + i, 7 - i * 2, 1, col); }
const fmt = s => { s = Math.floor(clamp(s, 0, 300)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function timerBox(cx, by, sec, t, o = {}) {
  const col = o.pause ? C.sky : sec < 120 ? C.lgreen : sec < 240 ? C.yellow : C.red;
  const flash = sec >= 300 && step(t, 6) % 2;
  R(cx - 16, by - 13, 32, 13, C.ink); R(cx - 15, by - 12, 30, 11, flash ? C.red : C.black);
  R(cx - 13, by - 10, 3, 3, col); P(cx - 12, by - 9, C.black); // tiny clock
  if (o.pause) { R(cx - 3, by - 10, 2, 7, col); R(cx + 1, by - 10, 2, 7, col); }
  else txt(fmt(sec), cx + 3, by - 13, flash ? C.white : col, { size: 10, align: 'center' });
  R(cx - 1, by, 3, 2, C.ink);
}
function win(x, y, w, h, fill = C.navy) { R(x - 1, y - 1, w + 2, h + 2, C.ink); R(x, y, w, h, C.white); R(x + 2, y + 2, w - 4, h - 4, fill); }
function walkPose(t) { return step(t, 9) % 2 ? 'run0' : 'run1'; }
function dim(k = 0.5) { ditherRect(0, 0, W, H, C.black, k); }

let SIL = null;
function dogSil() { if (SIL) return SIL; const d = dog('sit'); SIL = new OffscreenCanvas(d.width, d.height); const c = SIL.getContext('2d');
  c.drawImage(d, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#2a2638'; c.fillRect(0, 0, d.width, d.height); return SIL; }
// ---------- scenes: (t local, s shot) ----------
const S = {};
S.title = (t, s) => {
  const b = s.opts.beats;
  kitchen(true, t); table(30, 138, 120); dim(0.3);
  const fallT = b[2] + 0.7, cy = drop(t, fallT, 138, 188, 0.35), cx = t < fallT ? 112 : Math.min(150, 112 + (t - fallT) * 90);
  if (t < fallT) { ditherRect(cx - 14, 120, 28, 18, C.gold, 0.35 + 0.15 * Math.sin(t * 5)); }
  blit(food('chicken'), cx, cy); burst(cx, cy - 4, t, fallT + 0.35);
  if (t > fallT + 0.5) timerBox(cx, cy - 14, (t - fallT - 0.5), t);
  if (t < fallT) sparkle(100, 124, t); if (t < fallT) sparkle(124, 128, t + 0.3);
  // title block
  const y = 56 - Math.round(6 * Math.abs(Math.sin(Math.PI * seg(t, 0, 0.5))) * (t < 0.5 ? 1 : 0));
  txt('ANG', 90, y, C.white, { size: 10, align: 'center', outline: C.ink });
  txt('FIVE-MINUTE', 90, y + 12, C.yellow, { size: 18, bold: true, align: 'center', outline: C.ink, shadow: C.dred });
  txt('RULE', 90, y + 32, C.yellow, { size: 30, bold: true, align: 'center', outline: C.ink, shadow: C.dred });
  if (t < b[2] && step(t, 2) % 2 === 0) txt('PRESS START', 90, 176, C.white, { size: 10, align: 'center', outline: C.ink });
};
S.world = (t, s) => {
  const b = s.opts.beats;
  R(0, 0, W, H, C.black); txt('TUTORIAL', 90, 44, C.sky, { size: 10, align: 'center' });
  win(10, 58, 160, 130, C.cream);
  for (let y = 120; y < 186; y += 16) for (let x = 12; x < 168; x += 16) R(x, y, 16, Math.min(16, 186 - y), ((x + y) / 16 | 0) % 2 ? C.cream : C.tan);
  R(12, 60, 156, 60, C.navy); for (let x = 12; x < 168; x += 14) R(x, 60, 1, 60, '#1e2247'); R(12, 118, 156, 2, C.wood);
  // timer progress strip
  const fall = b[0] + 0.5, tA = wt(0, 'timer'), tGO = Math.max(wt(2, 'over'), b[2] + 0.9);
  let sec = 0; if (t > tA) sec = t < b[2] ? lerp(0, 150, eo(seg(t, tA, b[2]))) : lerp(150, 300, Math.pow(seg(t, b[2], tGO), 1.6));
  const rot = t > tGO + 0.1;
  const y = drop(t, fall, 40, 170, 0.45);
  if (t > fall) blit(food('bread'), 90, y); burst(90, 164, t, fall + 0.45);
  if (rot) { ditherRect(80, 158, 20, 12, C.green, 0.45); const w = step(t, 4) % 2; line(84 + w, 150, 85 - w, 145, C.lgreen); line(95 - w, 150, 96 + w, 145, C.lgreen); }
  if (t > tA) timerBox(90, 150, sec, t);
  // legend bar
  R(20, 66, 140, 8, C.ink); R(21, 67, 55, 6, C.lgreen); R(76, 67, 46, 6, C.yellow); R(122, 67, 37, 6, C.red);
  if (t > tA) { const px = 21 + Math.round(138 * sec / 300); tri(px - 3, 76, C.white, 5); R(px, 64, 1, 12, C.white); }
  txt('0:00', 20, 78, C.white, { size: 8 }); txt('5:00', 160, 78, C.red, { size: 8, align: 'right' });
  if (t > b[1] && t < b[2] + 0.2) txt('LIGTAS', 90, 92, C.lgreen, { size: 12, bold: true, align: 'center', outline: C.ink });
  stamp('GAME OVER', 90, 90, t, tGO, C.red, 18);
};
const CARD = [['tatay', 'TATAY', [['BILIS', 1], ['TIBAY', 5]], C.blue], ['nanay', 'NANAY', [['ASINTA', 5], ['BILIS', 3]], C.purple],
  ['migs', 'KUYA MIGS', [['BILIS', 5], ['GUTOM', 5]], C.dred], ['ella', 'ELLA', [['LIIT', 5], ['SILIP', 4]], C.teal]];
S.family = (t, s) => {
  const b = s.opts.beats;
  gradV(0, 0, W, H, C.navy, C.plum); for (let i = 0; i < 20; i++) P(hash(i) * W | 0, 42 + hash(i, 3) * 150 | 0, (step(t, 3) + i) % 4 ? C.dgrey : C.white);
  txt('PUMILI NG KAKAMPI', 90, 44, C.gold, { size: 10, bold: true, align: 'center', outline: C.ink });
  let sel = -1; for (let i = 1; i <= 4; i++) if (t >= b[i] - 0.1) sel = i - 1;
  CARD.forEach(([who, name, st, bg], i) => {
    const ap = b[0] + 0.3 + i * 0.22; if (t < ap) return;
    const x = 8 + (i % 2) * 84, y = 60 + (i >> 1) * 66 - (sel === i ? (step(t, 4) % 2) : 0), on = sel === i;
    const k = eo(seg(t, ap, ap + 0.2)); if (k < 1) { win(x + 40 - 40 * k, y + 32 - 32 * k, Math.max(4, 80 * k), Math.max(4, 64 * k)); return; }
    win(x, y, 80, 64, on ? '#2b3170' : C.navy); if (on) { R(x - 2, y - 2, 84, 1, C.gold); R(x - 2, y + 65, 84, 1, C.gold); R(x - 2, y - 2, 1, 68, C.gold); R(x + 81, y - 2, 1, 68, C.gold); }
    blit(portrait(who, on ? 'happy' : 'n', bg), x + 19, y + 36);
    txt(name, x + 4, y + 39, on ? C.gold : C.white, { size: 8, bold: true });
    st.forEach(([lab, v], j) => {
      txt(lab, x + 38, y + 5 + j * 16, C.lgrey, { size: 8 });
      for (let p = 0; p < 5; p++) R(x + 38 + p * 7, y + 16 + j * 16, 5, 3, p < v ? (on ? C.gold : C.lgreen) : C.dgrey);
    });
    if (who === 'nanay') blit(food('slipper'), x + 58, y + 60); if (who === 'migs') blit(food('lumpia'), x + 58, y + 60);
    if (who === 'tatay') blit(food('rice'), x + 58, y + 60); if (who === 'ella') blit(food('bread'), x + 58, y + 60);
    if (!on && sel >= 0) ditherRect(x, y, 80, 64, C.black, 0.4);
  });
  if (sel >= 0) { const x = 8 + (sel % 2) * 84, y = 60 + (sel >> 1) * 66; if (step(t, 4) % 2) tri(x - 6, y + 28, C.gold); }
};
S.battle = (t, s) => {
  const b = s.opts.beats;
  kitchen(true, t);
  const tFall = wt(0, 'lumpia') + 0.2, tRun = b[1] - 0.1, tGot = b[1] + 0.5;
  blit(person('tatay', 'stand', t > tGot ? 'happy' : 'n'), 30, 134); blit(person('nanay', 'stand', t > tFall && t < tGot ? 'shock' : 'n'), 58, 134);
  blit(person('ella', 'stand', t > tFall && t < tGot ? 'shock' : 'happy'), 84, 134);
  table(10, 126, 110);
  // lumpia
  const lx = t < tFall ? 100 : Math.min(132, 100 + (t - tFall) * 80), ly = drop(t, tFall, 126, 184, 0.35);
  let mx = 160, pose = 'stand', face = 'n';
  if (t > tRun) { const u = seg(t, tRun, tGot - 0.1); mx = Math.round(lerp(160, 142, u)); pose = u < 1 ? walkPose(t) : 'reach'; }
  if (t > tGot + 0.3) { pose = 'cheer'; face = 'happy'; }
  blit(person('migs', pose, face), mx, 186, { flip: true });
  if (t < tGot) { blit(food('lumpia'), lx, ly); burst(lx, ly - 4, t, tFall + 0.35); }
  else if (t < tGot + 0.3) blit(food('lumpia'), mx - 9, 168); else blit(food('lumpia'), mx, 150 - (step(t, 4) % 2));
  if (t > tFall + 0.35) timerBox(t < tGot ? lx : 108, t < tGot ? 168 : 158, t < tGot ? 4 * seg(t, tFall + 0.35, tGot) : 4, t);
  if (t > tGot && t < tGot + 0.8 && step(t, 8) % 2) txt('LIGTAS!', 132, 132, C.lgreen, { size: 10, bold: true, align: 'center', outline: C.ink });
  txt('HAPUNAN 1', 68, 44, C.white, { size: 8, outline: C.ink });
  // battle menu
  if (t > tFall + 0.6 && t < tGot + 0.3) {
    win(110, 46, 64, 44); ['DAMPOT', 'TAKBO', 'IHIP'].forEach((m, i) => txt(m, 124, 49 + i * 13, i === 0 ? C.gold : C.white, { size: 10 }));
    if (step(t, 4) % 2 || t > tRun - 0.3) tri(115, 52, C.gold);
  }
  if (t > b[2] - 0.1) {
    const k = eo(seg(t, b[2] - 0.1, b[2] + 0.15)); win(30, 56, 120, Math.max(6, 40 * k), C.navy);
    if (k > 0.9) { txt('ITEM GET!', 90, 59, C.gold, { size: 10, bold: true, align: 'center' }); blit(food('lumpia'), 66, 90); txt('LUMPIA', 100, 76, C.white, { size: 10, align: 'center' });
      sparkle(40, 64, t); sparkle(140, 84, t + 0.2); }
  }
};
function panel(i, y, t, t0, f) {
  if (t < t0) return; const x = Math.round(8 + 172 * (1 - eo(seg(t, t0, t0 + 0.25))));
  R(x - 1, y - 1, 166, 46, C.ink); R(x, y, 164, 44, C.navy); for (let xx = 0; xx < 164; xx += 8) R(x + xx, y + 34, 8, 10, (xx / 8) % 2 ? C.cream : C.tan);
  fx.save(); fx.beginPath(); fx.rect(x, y, 164, 44); fx.clip(); f(t - t0, x, y); fx.restore();
}
S.escalate = (t, s) => {
  const b = s.opts.beats;
  R(0, 0, W, H, C.black); for (let i = 0; i < 30; i++) P(hash(i, 1) * W | 0, hash(i, 2) * 200 | 0, C.dgrey);
  if (t < b[1] - 0.1) {
    const k = back(seg(t, 0.1, 0.45));
    txt('STAGE 2', 90, 70, C.gold, { size: 22, bold: true, align: 'center', outline: C.ink, shadow: C.dred, k: k < 0.5 ? 2 : 1 });
    txt('BAWAT HAPUNAN, LABAN', 90, 104, C.white, { size: 10, align: 'center' });
    for (let i = 0; i < 3; i++) blit(food(['rice', 'hotdog', 'chicken'][i]), 50 + i * 40, 150 + (step(t + i * 0.2, 4) % 2));
    return;
  }
  panel(0, 46, t, b[1] - 0.1, (u, x, y) => {
    const ux = Math.round(lerp(x + 10, x + 70, seg(u, 0.2, 1.4))); blit(person('tatay', u < 1.4 ? walkPose(u * 0.5) : 'reach', u > 1.6 ? 'happy' : 'n'), ux, y + 42);
    blit(food('rice'), x + 92, y + 40); timerBox(x + 92, y + 28, 3 * seg(u, 0.1, 1.4), u);
    txt('KANIN', x + 150, y + 4, C.white, { size: 8, align: 'right' }); if (u > 1.4) txt('0:03 ✓'.replace('✓', ''), x + 150, y + 14, C.lgreen, { size: 10, bold: true, align: 'right' });
  });
  panel(1, 96, t, b[2] - 0.1, (u, x, y) => {
    const ux = Math.round(lerp(x + 10, x + 76, seg(u, 0.1, 0.9))); blit(person('ella', 'crawl', u > 1 ? 'happy' : 'n'), ux, y + 42);
    blit(food('hotdog'), x + 96, y + 40); timerBox(x + 96, y + 28, 2 * seg(u, 0.05, 0.9), u);
    txt('HOTDOG', x + 150, y + 4, C.white, { size: 8, align: 'right' }); if (u > 0.9) txt('0:02', x + 150, y + 14, C.lgreen, { size: 10, bold: true, align: 'right' });
  });
  const tT = wt(3, 'ibato') - (b[3] - 0.1);
  panel(2, 146, t, b[3] - 0.1, (u, x, y) => {
    blit(person('nanay', u > tT && u < tT + 0.5 ? 'throw' : 'stand', 'n'), x + 18, y + 42);
    const v = seg(u, tT, tT + 0.45), sx = lerp(x + 24, x + 112, v), sy = y + 24 - Math.sin(v * Math.PI) * 18;
    if (u > tT && v < 1) blit(food('slipper'), sx, sy); if (v >= 1) blit(food('slipper'), x + 112, y + 40);
    blit(food('chicken'), x + 128, y + 40); timerBox(x + 112, y + 26, v >= 1 ? 1 : seg(u, 0, tT + 0.45), u, { pause: v >= 1 });
    if (v >= 1 && u < tT + 0.6) SH = 2; burst(x + 112, y + 18, u, tT + 0.45, C.gold);
    txt('MANOK', x + 160, y + 4, C.white, { size: 8, align: 'right' }); if (v >= 1) txt('PAUSE', x + 160, y + 14, C.sky, { size: 10, bold: true, align: 'right' });
  });
  const tc = send(3) + 0.15; if (t > tc) stamp('COMBO x3!', 90, 118, t, tc, C.gold, 20);
};
S.problem = (t, s) => {
  const b = s.opts.beats;
  kitchen(true, t); dim(0.45);
  const shock = t > wt(1, 'bumibilis');
  ['tatay', 'nanay', 'migs', 'ella'].forEach((w, i) => blit(person(w, 'stand', shock ? 'shock' : 'n'), 24 + i * 30, 126));
  table(8, 118, 130);
  if (t < b[1]) { if (step(t, 3) % 2) txt('?', 120, 70, C.white, { size: 18, bold: true, outline: C.ink }); }
  // fish race
  const f0 = b[1] + 0.2, fast = wt(1, 'bumibilis'), go = fast + 0.7;
  const sec = t < fast ? 2 * seg(t, f0 + 0.4, fast) : lerp(2, 300, Math.pow(seg(t, fast, go), 2));
  const F = [['fish', 40, f0, 'isda'], ['adobo', 90, wt(2, 'adobo') - 0.4, 'adobo'], ['lechon', 140, wt(2, 'lechon') - 0.4, 'lechon']];
  F.forEach(([k, x, t0, word], i) => {
    if (t < t0) return; const y = drop(t, t0, 120, 186, 0.35); blit(food(k), x, y); burst(x, y - 4, t, t0 + 0.35);
    const sx = i === 0 ? sec : t < t0 + 0.4 ? 0 : lerp(0, 300, Math.pow(seg(t, t0 + 0.4, t0 + 0.9), 2));
    if (t > t0 + 0.35) timerBox(x, 172, sx, t);
    if (i === 0 && t > fast && t < go) for (let j = 0; j < 3; j++) { const xx = x + 18 + ((step(t, 12) + j * 3) % 9); tri(xx, 160, C.yellow, 7); }
    const tx = i === 0 ? go : t0 + 0.9; if (t > tx) { const o = t - tx < 0.1 ? 2 : 0; line(x - 8 - o, 176 - o, x + 8 + o, 190 + o, C.red); line(x + 8 + o, 176 - o, x - 8 - o, 190 + o, C.red); line(x - 7, 176, x + 9, 190, C.red); line(x + 9, 176, x - 7, 190, C.red); if (t - tx < 0.1) SH = 2; }
  });
  if (t > go && t < b[2]) stamp('GAME OVER', 90, 60, t, go, C.red, 18);
  if (t > b[3] - 0.1) { win(30, 50, 120, 30, C.dred); txt('NAILIGTAS: 0 / 3', 90, 58, C.white, { size: 10, bold: true, align: 'center' }); }
};
S.probe = (t, s) => {
  const b = s.opts.beats;
  R(0, 0, W, H, C.black); ditherRect(0, 150, W, 50, C.navy, 0.5);
  for (let y = 170; y < 200; y += 10) for (let x = 0; x < 180; x += 10) if (((x + y) / 10) % 2) ditherRect(x, y, 10, 10, C.dgrey, 0.5);
  // tablecloth edge + legs
  R(0, 42, 180, 20, C.white); for (let x = 0; x < 180; x += 8) { R(x, 42, 4, 20, C.red); R(x + 2, 62, 4, 3, (x / 8) % 2 ? C.white : C.red); }
  R(14, 65, 6, 125, C.brown); R(160, 65, 6, 125, C.brown); R(19, 65, 1, 125, C.ink);
  const blink = step(t, 8) % 24 === 0;
  blit(person('ella', 'crawl', blink ? 'happy' : 'n'), Math.round(lerp(-20, 58, eo(seg(t, 0.1, 1.2)))), 190, { k: 2 });
  const ap = b[0] + 1.6; const k = seg(t, ap, ap + 0.8);
  if (k > 0) { if (bayer(3, 1) < k || k > 0.5) blit(dogSil(), 140, 190, { k: 2, flip: true });
    if (step(t, 6) % 10) { R(113, 157, 2, 2, C.gold); } if (step(t, 3) % 2) P(124, 176, C.red); }
  const ex = send(0) + 0.3; if (t > ex) { txt('!', 66, 134 - (t - ex < 0.15 ? 3 : 0), C.gold, { size: 16, bold: true, outline: C.ink }); }
};
S.twist = (t, s) => {
  const b = s.opts.beats;
  R(0, 0, W, H, C.black);
  const spot = seg(t, 0, 0.5); for (let y = 100; y < 196; y++) { const w = Math.round((y - 100) * 0.55 * spot); if (w > 0) ditherRect(90 - w, y, w * 2, 1, C.dgrey, 0.5); }
  oval(90, 188, 40, 6, C.dgrey);
  const tPress = b[1] + 0.2, tGO = wt(2, 'ligtas') - 0.2, tWalk = b[3] - 0.1, tGone = tWalk + 1.6;
  const fishOn = t < tWalk + 0.7;
  // fish + timer bottom-left
  if (t > b[1]) { if (fishOn) blit(food('fish'), 36, 188); const sec = t < tPress + 0.2 ? 3 : lerp(3, 300, Math.pow(seg(t, tPress + 0.2, tGO), 1.4)); timerBox(36, 172, sec, t);
    if (t > tGO && t < tGO + 0.15) SH = 2; if (t > tGO && fishOn) txt('GAME OVER', 36, 150, C.red, { size: 8, bold: true, align: 'center', outline: C.ink }); }
  // Bantay at 2x
  let dx = 96, pose = t > tPress && t < tWalk ? 'press' : 'sit', flip = false;
  if (t > tWalk) { const u = seg(t, tWalk, tWalk + 0.7); dx = Math.round(lerp(96, 56, u)); pose = u < 1 ? walkPose(t) : 'sit'; flip = true;
    if (t > tWalk + 0.9) { dx = Math.round(lerp(56, 230, seg(t, tWalk + 0.9, tGone))); pose = walkPose(t); flip = false; } }
  blit(dog(pose === 'run0' ? 'walk0' : pose === 'run1' ? 'walk1' : pose), dx, 190, { k: 2, flip });
  if (t > tWalk + 0.7) blit(food('fish'), flip ? dx - 22 : dx + 22, 176, { flip });
  if (t < b[1] + 0.1) { const k = eo(seg(t, b[0] + 0.3, b[0] + 0.6)); if (k > 0) { win(40, 54, 100, Math.max(6, 34 * k));
    if (k > 0.9) { txt('BANTAY', 90, 57, C.gold, { size: 12, bold: true, align: 'center' }); txt('ASO  •  LV 98', 90, 73, C.white, { size: 8, align: 'center' }); } } }
  if (t > tPress && t < tGO + 0.3) {
    if (step(t, 4) % 2) { tri(62, 70, C.yellow, 15); tri(72, 70, C.yellow, 15); }
    txt('FAST', 120, 66, C.yellow, { size: 12, bold: true, align: 'center', outline: C.ink }); txt('FORWARD', 120, 80, C.yellow, { size: 12, bold: true, align: 'center', outline: C.ink });
  }
  if (t > tWalk + 0.7 && t < tWalk + 1.4) txt('+1 ISDA', dx, 120, C.lgreen, { size: 10, bold: true, align: 'center', outline: C.ink });
};
S.ending = (t, s) => {
  const b = s.opts.beats;
  kitchen(true, t); dim(0.35);
  for (let i = 0; i < 14; i++) blit(food('bone'), 50 + hash(i, 7) * 90 | 0, 176 + hash(i, 9) * 14 | 0, { flip: i % 2 });
  const tw = send(1) + 0.35;
  blit(dog(t > tw ? 'wink' : 'lie'), 98, 194, { k: 2 });
  if (t > tw) { sparkle(118, 166, t); burst(116, 168, t, tw, C.gold); }
  const k = eo(seg(t, 0.25, 0.5)); if (k > 0) { win(24, 50, 132, Math.max(6, 78 * k));
    if (k > 0.9) {
      txt('LEVEL UP!', 90, 54, C.gold, { size: 14, bold: true, align: 'center', outline: C.ink });
      const lv = t < 0.9 ? 98 : 99; txt(`BANTAY   LV ${lv}`, 90, 76, C.white, { size: 10, align: 'center' });
      if (t > 1.2) txt('BUSOG        +99', 90, 92, C.lgreen, { size: 8, align: 'center' });
      if (t > 1.6) txt('BILIS NG TIMER  +99', 90, 104, C.lgreen, { size: 8, align: 'center' });
      sparkle(36, 60, t); sparkle(144, 62, t + 0.3);
    } }
};
S.end = (t, s) => {
  R(0, 0, W, H, C.black);
  const y = Math.round(drop(t, 0.05, -20, 80, 0.4));
  txt('GAME OVER?', 90, y, C.red, { size: 22, bold: true, align: 'center', outline: C.ink, shadow: C.dred });
  if (t > 0.7) { if (step(t, 3) % 2) tri(52, 124, C.white); txt('CONTINUE', 62, 120, C.white, { size: 12, bold: true }); }
  if (t > 1.2) { R(40, 156, 100, 1, C.dgrey); txt('Ctrl Alt Delight', 90, 162, C.gold, { size: 12, bold: true, align: 'center' }); }
  if (t > 1.6) blit(dog(step(t, 2) % 3 === 0 ? 'wink' : 'lie'), 150, 196);
};

// ---------- dialog box: types the current sentence with the voice ----------
function wrap(str, max, size) { const out = []; let cur = ''; for (const w of str.split(' ')) { const tr = cur ? cur + ' ' + w : w; if (txtW(tr, size) > max && cur) { out.push(cur); cur = w; } else cur = tr; } if (cur) out.push(cur); return out; }
const WR = new Map();
function dialog(T) {
  const S2 = TL.sents; let i = -1; for (let k = 0; k < S2.length; k++) if (S2[k].t0 - 0.08 <= T) i = k; if (i < 0) return;
  const sn = S2[i], nxt = S2[i + 1]; if (T > sn.t1 + 1.0 && (!nxt || T < nxt.t0 - 0.08)) return;
  const words = sn.text.split(' '), cs = TL.cues.filter(c => c.s === i);
  let n = 0; words.forEach((w, j) => { const c = cs[j]; if (!c) { n += w.length + 1; return; } if (T >= c.t1) n += w.length + 1; else if (T > c.t0) n += Math.round(w.length * (T - c.t0) / (c.t1 - c.t0)); });
  const size = 10; if (!WR.has(i)) WR.set(i, wrap(sn.text, 156, size)); const lines = WR.get(i);
  R(5, 195, 170, 52, C.ink); R(6, 196, 168, 50, C.white); R(8, 198, 164, 46, C.navy);
  let left = n; lines.forEach((ln, j) => { if (left <= 0) return; const s2 = ln.slice(0, left); left -= ln.length + 1; txt(s2, 12, 199 + j * 13, C.white, { size, shadow: C.ink }); });
  if (n >= sn.text.length && step(T, 3) % 2) triDown(162, 238, C.gold);
}

// ---------- frame ----------
function renderShot(i, lt) { CUR = i; S[shots[i].scene](lt, shots[i]); }
export function renderFilm(g, T, Q) {
  T = clamp(T, 0, total - 1e-3); let i = 0; while (i < shots.length - 1 && T >= starts[i + 1]) i++;
  const lt = T - starts[i]; SH = 0; bind(fx); fx.setTransform(1, 0, 0, 1, 0, 0); fx.imageSmoothingEnabled = false;
  if (i > 0 && lt < XF) {
    renderShot(i - 1, shots[i - 1].dur + lt); fax.clearRect(0, 0, W, H); fax.drawImage(fb, 0, 0);
    renderShot(i, lt); const k = lt / XF, A = fax.getImageData(0, 0, W, H), B = fx.getImageData(0, 0, W, H), a = A.data, bb = B.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x, y) >= k) { const p = (y * W + x) * 4; bb[p] = a[p]; bb[p + 1] = a[p + 1]; bb[p + 2] = a[p + 2]; }
    fx.putImageData(B, 0, 0);
  } else renderShot(i, lt);
  if (shots[i].scene !== 'end') dialog(T);
  const sx = SH ? (step(T, 30) % 2 ? SH : -SH) : 0;
  g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920); g.drawImage(fb, sx * 6, 0, 1080, 1920);
}
