// The Santos family, Bantay, the food, the kitchen: all drawn from rects on the 180x320 grid.
import { C, R, P, disk, oval, line, box, sprite, gradV, ditherRect, bayer, scaled } from './px.js';

const LOOK = {
  tatay: { hair: C.ink, shirt: C.white, shirtD: C.lgrey, pants: C.brown, w: 18, h: 30, mus: true, belly: true },
  nanay: { hair: C.brown, shirt: C.pink, shirtD: '#c97a92', pants: C.pink, w: 16, h: 29, bun: true, dress: true },
  migs: { hair: C.ink, shirt: C.red, shirtD: C.dred, pants: C.blue, w: 16, h: 28, spiky: true },
  ella: { hair: C.ink, shirt: C.yellow, shirtD: C.orange, pants: C.yellow, w: 14, h: 22, pig: true, dress: true },
};
// pose: stand | run0 | run1 | reach | throw | crawl | cheer | sit
export function person(who, pose = 'stand', face = 'n') {
  const L = LOOK[who];
  return sprite(`p|${who}|${pose}|${face}`, L.w + 8, L.h + 2, () => {
    const s = who === 'ella' ? 0.8 : 1, cx = 4 + L.w / 2 | 0, top = 1;
    if (pose === 'crawl') { // on hands and knees, facing right
      R(cx - 7, top + 15, 12, 5, L.shirt); R(cx - 7, top + 19, 3, 3, L.pants); R(cx - 2, top + 19, 2, 3, L.pants); R(cx + 3, top + 19, 2, 3, C.skin);
      head(cx + 6, top + 13, L, face, 5); return;
    }
    const hr = Math.round(6 * s), hy = top + hr, by = hy + hr + 1, bh = Math.round(8 * s), bw = Math.round((L.belly ? 12 : 10) * s), lh = L.h - (by + bh) + 1;
    // legs
    const lx = cx - (bw >> 1) + 1, rx = cx + (bw >> 1) - 3;
    const lo = pose === 'run0' ? [-2, 1] : pose === 'run1' ? [1, -2] : [0, 0];
    if (pose === 'sit') { R(cx - 3, by + bh, 8, 2, L.pants); }
    else { R(lx + lo[0], by + bh, 2, lh - 1, L.dress ? C.skin : L.pants); R(rx + lo[1], by + bh, 2, lh - 1, L.dress ? C.skin : L.pants);
      R(lx + lo[0] - 1, by + bh + lh - 2, 3, 1, C.ink); R(rx + lo[1], by + bh + lh - 2, 3, 1, C.ink); }
    // back arm
    const arm = (front) => {
      const sx = front ? cx + (bw >> 1) - 1 : cx - (bw >> 1) - 1, sy = by + 1;
      if (pose === 'reach' && front) { R(sx, sy + 1, 7, 2, L.shirt); R(sx + 7, sy + 1, 2, 2, C.skin); }
      else if ((pose === 'throw' || pose === 'cheer') && front) { R(sx, sy - 5, 2, 6, L.shirt); R(sx, sy - 7, 2, 2, C.skin); }
      else if (pose === 'cheer') { R(sx, sy - 5, 2, 6, L.shirt); R(sx, sy - 7, 2, 2, C.skin); }
      else { R(sx, sy, 2, bh - 2, L.shirt); R(sx, sy + bh - 2, 2, 2, C.skin); }
    };
    arm(false);
    if (L.dress) { R(cx - (bw >> 1) - 1, by, bw + 2, bh + 2, L.shirt); R(cx - (bw >> 1) - 1, by + bh, bw + 2, 2, L.shirtD); }
    else { R(cx - (bw >> 1), by, bw, bh, L.shirt); R(cx + (bw >> 1) - 2, by, 2, bh, L.shirtD); R(cx - (bw >> 1), by + bh - 2, bw, 2, L.pants); }
    if (L.belly) R(cx - 4, by + 2, 8, 4, L.shirt);
    arm(true);
    head(cx, hy, L, face, hr);
  });
}
function head(cx, cy, L, face, r) {
  disk(cx, cy, r, C.skin); R(cx + r - 2, cy - 1, 2, 3, C.skinD);
  // hair
  if (L.spiky) { R(cx - r, cy - r, r * 2 + 1, 3, L.hair); for (let i = -r; i < r; i += 3) R(cx + i, cy - r - 2, 2, 2, L.hair); R(cx - r, cy - r + 3, 2, 3, L.hair); }
  else if (L.bun) { R(cx - r, cy - r, r * 2 + 1, 3, L.hair); R(cx - r - 1, cy - r + 2, 2, r, L.hair); disk(cx - r + 1, cy - r - 1, 2, L.hair); }
  else if (L.pig) { R(cx - r, cy - r, r * 2 + 1, 2, L.hair); R(cx - r - 2, cy - 1, 2, 4, L.hair); R(cx + r + 1, cy - 1, 2, 4, L.hair); R(cx - r - 2, cy - 2, 2, 1, C.red); }
  else { R(cx - r, cy - r, r * 2 + 1, 3, L.hair); R(cx - r, cy - r + 3, 2, 2, L.hair); }
  // face (facing right: eyes shifted right)
  const ex = cx + 1;
  if (face === 'happy') { P(ex - 2, cy, C.ink); P(ex - 3, cy + 1, C.ink); P(ex - 1, cy + 1, C.ink); P(ex + 2, cy, C.ink); P(ex + 1, cy + 1, C.ink); P(ex + 3, cy + 1, C.ink); }
  else if (face === 'shock') { R(ex - 3, cy - 1, 2, 3, C.ink); R(ex + 1, cy - 1, 2, 3, C.ink); }
  else { R(ex - 2, cy - 1, 1, 2, C.ink); R(ex + 2, cy - 1, 1, 2, C.ink); }
  if (L.mus) R(ex - 2, cy + 2, 5, 1, C.ink);
  if (face === 'shock') R(ex, cy + 3, 2, 2, C.dred); else if (face === 'happy') R(ex - 1, cy + 3, 3, 1, C.dred); else R(ex, cy + 3, 2, 1, C.dred);
  if (r >= 6) { P(ex - 4, cy + 2, C.pink); }
}
// 28x28 portrait: the same head drawn twice as big, on a coloured card
export function portrait(who, face = 'n', bg = C.blue) {
  const L = LOOK[who];
  return sprite(`por|${who}|${face}|${bg}`, 28, 28, () => {
    R(0, 0, 28, 28, bg);
    scaled(2, () => { head(7, 8, L, face, 6); R(1, 14, 13, 1, L.shirt); });
  });
}

// Bantay: a brown aspin with a white chest. pose: sit | walk0 | walk1 | press | lie | wink
export function dog(pose = 'sit') {
  return sprite(`dog|${pose}`, 26, 18, () => {
    const B = C.wood, D = C.brown;
    if (pose === 'lie' || pose === 'wink') {
      R(2, 11, 18, 5, B); R(4, 15, 3, 2, B); R(14, 15, 3, 2, B); R(8, 12, 6, 3, C.cream);
      disk(20, 10, 4, B); R(22, 11, 3, 2, D); P(24, 11, C.ink); R(17, 5, 3, 3, D);
      if (pose === 'wink') { R(19, 9, 2, 1, C.ink); } else P(20, 9, C.ink);
      R(0, 9, 3, 2, B); return;
    }
    const lo = pose === 'walk0' ? [1, -1] : pose === 'walk1' ? [-1, 1] : [0, 0];
    R(4, 7, 13, 6, B); R(9, 9, 6, 4, C.cream);
    R(5 + lo[0], 13, 2, 4, B); R(14 + lo[1], 13, 2, 4, B); R(8, 13, 2, 4, B);
    disk(19, 6, 4, B); R(21, 7, 4, 3, B); P(24, 7, C.ink); R(16, 1, 3, 3, D); P(20, 5, C.ink); R(21, 10, 2, 1, C.dred);
    R(1, 5, 3, 2, B); R(0, 3, 2, 2, B);
    if (pose === 'press') { R(16, 10, 3, 3, B); R(18, 9, 5, 4, C.dgrey); P(20, 10, C.red); P(21, 11, C.green); }
  });
}

// ---------- food ----------
export function food(kind) {
  return sprite(`f|${kind}`, 16, 10, () => {
    if (kind === 'chicken') { oval(6, 5, 5, 4, C.orange); R(3, 3, 4, 2, C.gold); R(10, 4, 4, 2, C.cream); disk(14, 4, 1, C.cream); disk(14, 6, 1, C.cream); }
    if (kind === 'bread') { oval(8, 5, 6, 4, C.tan); R(4, 3, 8, 1, C.gold); R(5, 7, 6, 1, C.wood); }
    if (kind === 'lumpia') { R(2, 3, 12, 4, C.gold); R(2, 6, 12, 1, C.orange); P(4, 4, C.cream); P(8, 4, C.cream); P(12, 4, C.cream); }
    if (kind === 'rice') { oval(8, 6, 6, 3, C.white); P(5, 5, C.lgrey); P(9, 4, C.lgrey); P(11, 6, C.lgrey); }
    if (kind === 'hotdog') { R(2, 3, 12, 4, C.red); R(3, 3, 10, 1, '#e86060'); P(1, 4, C.dred); P(14, 4, C.dred); }
    if (kind === 'fish') { oval(7, 5, 6, 3, C.grey); R(12, 2, 3, 7, C.dgrey); P(3, 4, C.ink); R(5, 6, 4, 1, C.lgrey); R(7, 3, 3, 1, C.gold); }
    if (kind === 'adobo') { oval(8, 6, 7, 3, C.cream); oval(8, 5, 5, 2, C.brown); P(6, 4, C.dred); P(10, 5, C.dred); }
    if (kind === 'lechon') { R(2, 4, 4, 4, C.gold); R(7, 3, 4, 5, C.orange); R(11, 5, 4, 3, C.gold); R(2, 4, 4, 1, C.cream); R(7, 3, 4, 1, C.cream); }
    if (kind === 'bone') { R(3, 4, 10, 2, C.white); disk(3, 4, 1, C.white); disk(3, 6, 1, C.white); disk(13, 4, 1, C.white); disk(13, 6, 1, C.white); }
    if (kind === 'slipper') { oval(8, 5, 7, 3, C.blue); R(5, 3, 2, 3, C.red); R(9, 3, 2, 3, C.red); }
    if (kind === 'remote') { R(4, 1, 8, 9, C.dgrey); P(6, 3, C.red); P(9, 3, C.green); R(6, 6, 4, 1, C.lgrey); R(6, 8, 4, 1, C.lgrey); }
  });
}

// ---------- rooms ----------
export function kitchen(night = true, t = 0) {
  const wall = night ? C.navy : C.teal, wallD = night ? '#1e2247' : '#2f8a84';
  R(0, 0, 180, 140, wall); for (let x = 0; x < 180; x += 12) R(x, 0, 1, 140, wallD);
  // window with moon/stars
  box(16, 26, 46, 38, night ? C.black : C.ice); R(38, 27, 1, 36, C.ink); R(17, 44, 44, 1, C.ink);
  if (night) { disk(28, 36, 5, C.cream); disk(30, 35, 4, C.black); for (let i = 0; i < 6; i++) P(20 + hash(i) * 38 | 0, 30 + hash(i, 2) * 30 | 0, (Math.floor(t * 3 + i) % 3) ? C.white : C.grey); }
  // shelf + fridge + clock
  R(76, 34, 50, 3, C.wood); [80, 92, 104, 116].forEach((x, i) => box(x, 24, 8, 10, [C.red, C.yellow, C.green, C.white][i]));
  box(140, 40, 32, 100, C.lgrey); R(141, 76, 30, 1, C.grey); R(166, 52, 2, 16, C.grey); R(166, 84, 2, 20, C.grey);
  disk(108, 14, 7, C.white); line(108, 14, 108, 9, C.ink); line(108, 14, 112, 14, C.ink);
  // floor: checker tiles with perspective-free rows
  for (let y = 140; y < 320; y += 10) for (let x = 0; x < 180; x += 10) R(x, y, 10, 10, ((x + y) / 10) % 2 ? C.cream : C.tan);
  R(0, 140, 180, 2, C.wood);
}
export function table(x, y, w = 120) {
  R(x, y, w, 6, C.white); for (let i = 0; i < w; i += 6) R(x + i, y + 6, 3, 3, C.red); R(x, y + 6, w, 1, C.red);
  R(x + 6, y + 9, 4, 38, C.brown); R(x + w - 10, y + 9, 4, 38, C.brown);
}
function hash(a, b = 0) { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
