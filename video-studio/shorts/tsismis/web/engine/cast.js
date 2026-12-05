// Cast for "Ang Toll ng Tsismis", built on the mid-century engine (toon.js / chars.js, MIT, lemo-opuscar).
// One parameterised barangay person: egg head whose nose is part of the face outline, a held body, and
// only arms, hands, eyes and mouth animate (limited animation).
import { PAL, shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, reg, path, text, star } from './toon.js';
import { drawHand } from './chars.js';

const UA = 98, FA = 90;
function joints(p, which) {
  const front = p.view === 'front';
  const sh = front ? [which === 'F' ? 50 : -50, -384] : (which === 'F' ? [40, -384] : [-36, -386]);
  const rest = front ? (which === 'F' ? { a1: 1.36, a2: 1.5 } : { a1: 1.78, a2: 1.64 }) : (which === 'F' ? { a1: 1.3, a2: 1.52 } : { a1: 1.86, a2: 1.7 });
  const a = p[which === 'F' ? 'armF' : 'armB'] || rest;
  const el = [sh[0] + Math.cos(a.a1) * UA, sh[1] + Math.sin(a.a1) * UA];
  const ha = [el[0] + Math.cos(a.a2) * FA, el[1] + Math.sin(a.a2) * FA];
  return { sh, el, ha, a2: a.a2 };
}
export function handPos(p, which = 'F') { const J = joints(p, which), s = p.s ?? 1, d = p.dir ?? 1; return [p.x + J.ha[0] * s * d, p.y + J.ha[1] * s]; }
export function headPos(p) { const s = p.s ?? 1, d = p.dir ?? 1; return [p.x + 10 * s * d, p.y - 490 * s]; }

function arm(ctx, p, which, seed) {
  const J = joints(p, which), col = p.top, colD = p.topD;
  const P = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  if (p.shortSleeve) {
    const up = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2]], false, 4), lo = spline([[(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, J.ha], false, 6);
    ink(ctx, lo, 20, { seed: seed + 5, taper: false, wob: 0.06 }); const o = reg(seed, 1); ink(ctx, move(lo, o[0] * .6, o[1] * .6), 12, { seed: seed + 6, taper: false, color: p.skin || PAL.skin });
    ink(ctx, up, 28, { seed, taper: false, wob: 0.08 }); ink(ctx, move(up, o[0] * .6, o[1] * .6), 19, { seed: seed + 1, taper: false, color: col });
  } else {
    ink(ctx, P, 26, { seed, taper: false, wob: 0.08 }); const o = reg(seed, 1);
    ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 17, { seed: seed + 1, taper: false, wob: 0.05, color: col });
  }
  const hk = p[which === 'F' ? 'handF' : 'handB'] || 'open';
  if (p.hold && (p.hold.hand || 'F') === which) p.hold.draw(ctx, J.ha[0], J.ha[1], J.a2);
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, hk, which === 'F' ? -1 : 1, 1, p.skin || PAL.skin);
}

export function person(ctx, p, t = 0) {
  const front = p.view === 'front';
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale((p.s ?? 1) * (p.dir ?? 1), p.s ?? 1);
  if (p.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(6, 2, 86, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (!p.seated) {
    if (p.skirt) {
      shape(ctx, [[-48, -290], [48, -290], [70, -96], [-70, -96]], { fill: p.bottom, line: 3.8, seed: 41, grain: 0.3 });
      [-22, 22].forEach((x, i) => { shape(ctx, rect(x - 8, -98, 16, 80), { fill: p.skin || PAL.skin, line: 3, seed: 43 + i, grain: 0 }); shape(ctx, spline([[x - 16, -18], [x + 4, -20], [x + 24, -8], [x + 20, 0], [x - 16, 0]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); });
    } else {
      const legs = front ? [[[-46, -286], [-2, -286], [-8, -26], [-36, -26]], [[2, -286], [46, -286], [36, -26], [8, -26]]]
        : [[[-40, -286], [4, -286], [-4, -26], [-30, -26]], [[-2, -286], [44, -286], [34, -26], [10, -26]]];
      legs.forEach((L, i) => {
        const ax = (L[2][0] + L[3][0]) / 2;
        shape(ctx, L, { fill: p.bottom, line: 3.8, seed: 42 + i, grain: 0.3, breaks: 0.15 });
        const sh = front ? ellipse(ax, -8, 19, 9, 16) : spline([[ax - 16, -14], [ax + 6, -16], [ax + 30, -6], [ax + 26, 0], [ax - 16, 0]], true, 4);
        shape(ctx, sh, { fill: p.shoes || PAL.ink, line: 0, off: [0, 0], grain: 0 });
      });
    }
  }
  if (!front) arm(ctx, p, 'B', 70);
  const torso = spline([[-54, -380], [-40, -400], [40, -400], [54, -380], [48, -310], [50, -280], [-48, -280], [-50, -310]], true, 6);
  shape(ctx, torso, { fill: p.top, line: 4.2, seed: 50, grain: 0.35, breaks: 0.2,
    shade: front ? null : [{ pts: [[22, -404], [70, -404], [70, -270], [26, -270]], color: p.topD, alpha: 0.5 }] });
  if (p.apron) shape(ctx, [[-30, -360], [30, -360], [42, -282], [-42, -282]], { fill: p.apron, line: 3, seed: 55, grain: 0.25 });
  if (p.sash) { ink(ctx, [[-48, -390], [44, -292]], 18, { color: PAL.ink, taper: false, seed: 56 }); ink(ctx, [[-46, -386], [42, -296]], 12, { color: p.sash, taper: false, seed: 57 }); }
  if (p.buttons) for (let i = 0; i < 3; i++) shape(ctx, ellipse(front ? 0 : 14, -372 + i * 28, 4, 4, 8), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  shape(ctx, rrect(-18, -420, 38, 26, 8), { fill: p.skin || PAL.skin, line: 3.2, seed: 52, grain: 0.1 });
  head(ctx, p, t);
  if (front) arm(ctx, p, 'B', 70);
  arm(ctx, p, 'F', 60);
  ctx.restore();
}

function hair(ctx, p, layer) {
  const H = p.hair || PAL.hair, st = p.hairStyle || 'side';
  if (layer === 'back') {
    if (st === 'bob') shape(ctx, spline([[-8, -566], [-58, -546], [-78, -496], [-74, -440], [-88, -420], [-60, -424], [-40, -480], [-8, -514], [40, -520], [62, -530], [36, -562]], true, 6), { fill: H, line: 0, seed: 65, grain: 0.3 });
    if (st === 'bun') shape(ctx, ellipse(-58, -548, 30, 28, 24), { fill: H, line: 3.4, seed: 66, grain: 0.3 });
    if (st === 'curly') for (let i = 0; i < 9; i++) { const a = Math.PI * 0.9 + i * 0.22; shape(ctx, ellipse(Math.cos(a) * 58 - 6, -490 + Math.sin(a) * 66, 20, 20, 14), { fill: H, line: 2.6, seed: 67 + i, grain: 0.2 }); }
    return;
  }
  if (st === 'bald') { ink(ctx, spline([[-56, -470], [-62, -500], [-50, -520]], false, 4), 9, { color: H, taper: true, seed: 68 }); return; }
  if (st === 'side' || st === 'bob' || st === 'bun' || st === 'curly')
    shape(ctx, spline([[-50, -510], [-30, -556], [14, -566], [52, -536], [56, -512], [30, -526], [0, -530], [-30, -518]], true, 6), { fill: H, line: 0, seed: 69, grain: 0.3 });
  if (st === 'cap') { shape(ctx, spline([[-58, -506], [-50, -560], [10, -574], [52, -546], [56, -508]], true, 6), { fill: p.capColor || PAL.coral, line: 3.6, seed: 70, grain: 0.3 });
    shape(ctx, spline([[40, -514], [104, -506], [100, -496], [40, -500]], true, 4), { fill: p.capColor || PAL.coral, line: 3.2, seed: 71, grain: 0.2 }); }
  if (p.curlers) for (let i = 0; i < 4; i++) shape(ctx, rrect(-40 + i * 24, -572 + Math.abs(i - 1.5) * 6, 18, 26, 6), { fill: PAL.pink, line: 2.6, seed: 72 + i, grain: 0 });
}

function head(ctx, p, t) {
  const face = talkFace(p, t), blink = p.blink ?? 0, look = p.look || [0, 0];
  if (p.view === 'front') {
    hair(ctx, p, 'back');
    shape(ctx, ellipse(0, -480, 56, 66, 36), { fill: p.skin || PAL.skin, line: 4, seed: 61, grain: 0.15, breaks: 0.25 });
    hair(ctx, { ...p }, 'front');
    [-22, 22].forEach((x, i) => eye(ctx, x + look[0], -486 + look[1], face, blink, i));
    ink(ctx, spline([[2, -482], [-7, -458], [5, -455]], false, 4), 3.4, { seed: 64 });
    if (p.mustache) shape(ctx, spline([[-24, -446], [0, -452], [24, -446], [14, -438], [0, -442], [-14, -438]], true, 4), { fill: p.hair || PAL.hair, line: 0, seed: 63, grain: 0 });
    mouth(ctx, 0, -432, face);
    if (p.glasses) glasses(ctx, [[-22, -486], [22, -486]]);
    cheeks(ctx, [[-36, -458], [36, -458]]);
    return;
  }
  hair(ctx, p, 'back');
  const chain = [[52, -488], [50, -512], [34, -538], [-6, -552], [-44, -536], [-60, -496], [-56, -454], [-38, -424], [-8, -410], [22, -412], [38, -424], [44, -442], [52, -458]];
  shape(ctx, [...spline(chain, false, 6), [p.nose ?? 88, -470]], { fill: p.skin || PAL.skin, line: 4, seed: 66, grain: 0.15, breaks: 0.12 });
  hair(ctx, p, 'front');
  [[6, -490], [38, -493]].forEach(([x, y], i) => eye(ctx, x + look[0], y + look[1], face, blink, i, i === 1 ? 0.78 : 1));
  if (p.mustache) shape(ctx, spline([[10, -448], [36, -454], [60, -446], [44, -440], [26, -444]], true, 4), { fill: p.hair || PAL.hair, line: 0, seed: 63, grain: 0 });
  mouth(ctx, 28, -430, face);
  if (p.glasses) glasses(ctx, [[6, -490], [38, -493]], 0.85);
  cheeks(ctx, [[-14, -458]]);
}
function talkFace(p, t) {
  if (!p.talk) return p.face || 'neutral';
  return Math.floor(t * 8 + (p.x || 0)) % 2 ? 'wow' : (p.face === 'happy' ? 'happy' : 'neutral');
}
function glasses(ctx, E, k = 1) {
  E.forEach(([x, y], i) => ink(ctx, ellipse(x, y, 17 * k, 15, 20), 3.4, { closed: true, seed: 110 + i, breaks: 0 }));
  ink(ctx, [[E[0][0] + 16 * k, E[0][1]], [E[1][0] - 16 * k, E[1][1]]], 3, { seed: 112, taper: false });
}
function eye(ctx, x, y, face, blink, i, sx = 1) {
  if (face === 'happy' || blink > 0.5 || face === 'smug') {
    const up = face === 'happy';
    ink(ctx, up ? [[x - 8 * sx, y + 3], [x, y - 5], [x + 8 * sx, y + 3]] : [[x - 8 * sx, y], [x + 8 * sx, y]], 4, { seed: 80 + i, taper: false });
  } else {
    const r = face === 'wow' || face === 'shock' ? 8.5 : 6.8;
    shape(ctx, ellipse(x, y, r * 0.8 * sx, r * 1.3, 14), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(x + 1.5, y - 3.5, 2.2, 2.6, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  }
  const by = face === 'shock' ? y - 28 : face === 'wow' ? y - 24 : face === 'frown' ? y - 13 : y - 19, tilt = face === 'frown' ? (i ? -4 : 4) : face === 'smug' ? (i ? 2 : -2) : 0;
  ink(ctx, [[x - 9 * sx, by + tilt], [x + 9 * sx, by - tilt - 2]], 3.4, { seed: 90 + i, taper: true });
}
function mouth(ctx, x, y, face) {
  if (face === 'happy' || face === 'smug') shape(ctx, spline([[x - 16, y - 6], [x + 12, y - 8], [x + 4, y + 11], [x - 10, y + 9]], true, 6), { fill: PAL.coralD, line: 3.2, seed: 95, grain: 0, breaks: 0 });
  else if (face === 'wow' || face === 'shock') shape(ctx, ellipse(x - 2, y + 2, face === 'shock' ? 9 : 7, face === 'shock' ? 13 : 10, 16), { fill: PAL.coralD, line: 3.2, seed: 96, grain: 0, breaks: 0 });
  else if (face === 'frown') ink(ctx, spline([[x - 12, y + 4], [x - 1, y - 3], [x + 9, y + 4]], false, 5), 3.4, { seed: 97 });
  else ink(ctx, spline([[x - 12, y - 2], [x - 1, y + 4], [x + 9, y - 3]], false, 5), 3.4, { seed: 100 });
}
function cheeks(ctx, pts) { pts.forEach(([x, y], i) => shape(ctx, ellipse(x, y, 11, 7.5, 14), { fill: PAL.pink, line: 0, grain: 0, seed: 101 + i, alpha: 0.85 })); }

// ------------------------------------------------------------------ props
export function coin(ctx, x, y, r = 40, o = {}) {
  shape(ctx, ellipse(x, y, r, r, 32), { fill: PAL.mustard, line: 4, seed: o.seed ?? 300, grain: 0.2, shade: [{ pts: ellipse(x + r * 0.25, y + r * 0.25, r, r, 24), color: PAL.mustardD, alpha: 0.45 }] });
  ink(ctx, ellipse(x, y, r * 0.72, r * 0.72, 28), 2.6, { closed: true, seed: (o.seed ?? 300) + 1, breaks: 0.3, color: PAL.mustardD });
  text(ctx, '₱1', x, y + r * 0.32, { font: `${Math.round(r * 0.9)}px Slab`, fill: PAL.ink, align: 'center' });
}
export function coinStack(ctx, x, y, n, r = 46) {
  for (let i = 0; i < n; i++) {
    const yy = y - i * r * 0.32, xx = x + Math.sin(i * 2.3) * r * 0.12;
    shape(ctx, [...ellipse(xx, yy, r, r * 0.36, 24, 0, Math.PI), ...ellipse(xx, yy - r * 0.26, r, r * 0.36, 24, Math.PI, 0)], { fill: i % 2 ? PAL.mustard : PAL.mustardL, line: 3, seed: 320 + i, grain: 0.15, off: [0, 0] });
  }
}
// speech bubble (kidney-ish) with a tail toward (tx,ty); content drawn by fn inside
export function bubble(ctx, cx, cy, w, h, tx, ty, k = 1, fn = null, fill = PAL.white) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
  const a = Math.atan2(ty - cy, tx - cx), bx = cx + Math.cos(a) * w * 0.32, by = cy + Math.sin(a) * h * 0.32;
  const n = 14, pts = [];
  for (let i = 0; i < n; i++) { const u = i / n * TAU, wob = 1 + 0.05 * Math.sin(u * 5); pts.push([cx + Math.cos(u) * w / 2 * wob, cy + Math.sin(u) * h / 2 * wob]); }
  const tail = [[bx + Math.cos(a + 1.6) * 26, by + Math.sin(a + 1.6) * 26], [tx, ty], [bx + Math.cos(a - 1.6) * 26, by + Math.sin(a - 1.6) * 26]];
  shape(ctx, tail, { fill, line: 4, seed: 340, grain: 0.1 });
  shape(ctx, spline(pts, true, 6), { fill, line: 4.4, seed: 341, grain: 0.1, breaks: 0.1 });
  if (fn) fn(ctx);
  ctx.restore();
}
// picket fence along x0..x1 at floor y
export function fence(ctx, x0, x1, y, col = PAL.white, h = 150) {
  ink(ctx, [[x0, y - h * 0.35], [x1, y - h * 0.35]], 12, { color: PAL.ink, taper: false, seed: 360 });
  ink(ctx, [[x0, y - h * 0.75], [x1, y - h * 0.75]], 12, { color: PAL.ink, taper: false, seed: 361 });
  for (let x = x0 + 10, i = 0; x < x1 - 20; x += 48, i++)
    shape(ctx, [[x, y], [x, y - h], [x + 15, y - h - 20], [x + 30, y - h], [x + 30, y]], { fill: col, line: 3.4, seed: 362 + i, grain: 0.15 });
}
export function motor(ctx, x, y, s = 1, col = PAL.coral) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  [-70, 70].forEach((wx, i) => { shape(ctx, ellipse(wx, 0, 34, 34, 28), { fill: PAL.ink, line: 0, seed: 380 + i, grain: 0.1, off: [0, 0] }); shape(ctx, ellipse(wx, 0, 14, 14, 16), { fill: PAL.chrome, line: 2.4, seed: 382 + i, grain: 0 }); });
  shape(ctx, spline([[-70, -10], [-40, -50], [30, -54], [60, -30], [74, -6], [20, -4], [-20, -20]], true, 5), { fill: col, line: 4, seed: 384, grain: 0.3 });
  shape(ctx, rrect(-46, -70, 70, 18, 8), { fill: PAL.ink, line: 0, seed: 385, grain: 0, off: [0, 0] });
  ink(ctx, [[50, -50], [62, -96], [40, -104]], 6, { seed: 386, taper: false });
  ctx.restore();
}
export function lotto(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.12);
  shape(ctx, rrect(-80, -46, 160, 92, 8), { fill: PAL.white, line: 4, seed: 390, grain: 0.15 });
  text(ctx, 'LOTTO', 0, -12, { font: '30px Slab', fill: PAL.coralD, align: 'center' });
  [-48, -16, 16, 48].forEach((dx, i) => { shape(ctx, ellipse(dx, 20, 13, 13, 12), { fill: [PAL.teal, PAL.mustard, PAL.coral, PAL.blue][i], line: 2.4, seed: 391 + i, grain: 0 }); });
  ctx.restore();
}
export function plane(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.25);
  shape(ctx, spline([[-90, 0], [-60, -16], [80, -14], [100, 0], [80, 14], [-60, 16]], true, 5), { fill: PAL.white, line: 4, seed: 395, grain: 0.15 });
  shape(ctx, [[-10, -10], [30, -10], [-30, -70], [-50, -70]], { fill: PAL.blue, line: 3.4, seed: 396, grain: 0.2 });
  shape(ctx, [[-10, 10], [30, 10], [-30, 70], [-50, 70]], { fill: PAL.blue, line: 3.4, seed: 397, grain: 0.2 });
  shape(ctx, [[-80, -6], [-60, -6], [-90, -46], [-100, -46]], { fill: PAL.coral, line: 3, seed: 398, grain: 0.2 });
  ctx.restore();
}
export function heart(ctx, x, y, r = 26, col = PAL.coral) {
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40 * TAU; pts.push([x + r * 16 * Math.sin(u) ** 3 / 16, y - r * (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) / 16]); }
  shape(ctx, pts, { fill: col, line: 3.4, seed: 399, grain: 0.15 });
}
