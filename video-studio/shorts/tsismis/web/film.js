// "Ang Toll ng Tsismis" — a 1950s barangay classroom film (mid-century cartoon), 9:16.
// Timeline comes from timeline.json (built from the narration); scenes only call the engine.
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, xform, star, sparkle, text, fit, measure, arrow, dashed,
  paperFinish, kidney, boomerang, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, hash } from './engine/toon.js';
import { person, handPos, headPos, coin, coinStack, bubble, fence, motor, lotto, plane as airplane, heart } from './engine/cast.js';

export const W = 1080, H = 1920;
let TL = null, SH = [], CH = [];
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shd = (c, k) => mix(c, '#2B2420', k);
const pop = (u, u0, d = 0.3) => back(seg(u, u0, u0 + d), 1.9);
const NAVY = '#3B4766', GREY = '#9A948C';

// ------------------------------------------------------------------ cast
const KAP = { top: PAL.white, topD: PAL.paperD, bottom: NAVY, hairStyle: 'side', mustache: true, sash: PAL.coral, buttons: true };
const ROSA = { top: PAL.coral, topD: PAL.coralD, bottom: PAL.plum, skirt: true, hairStyle: 'bob', curlers: true };
const TONY = { top: PAL.white, topD: PAL.paperD, bottom: PAL.brown, hairStyle: 'bald', shortSleeve: true, skin: '#E0A97E' };
const JUN = { top: PAL.teal, topD: PAL.tealD, bottom: NAVY, hairStyle: 'cap', capColor: PAL.mustard, shortSleeve: true, skin: '#D99B6E' };
const LITA = { top: PAL.plum, topD: '#4F344D', bottom: PAL.avocado, skirt: true, hairStyle: 'bun' };
const NENA = { top: PAL.blue, topD: PAL.blueD, bottom: NAVY, skirt: true, hairStyle: 'bun', hair: GREY, glasses: true, apron: PAL.mustard };
const P = (base, o) => ({ ...base, ...o });

// ------------------------------------------------------------------ timeline
export function setup(tl) {
  TL = tl; let t = 0; SH = tl.shots.map(s => { const o = { ...s, t0: t, t1: t + s.dur, b: (s.opts && s.opts.beats) || [0] }; t += s.dur; return o; });
  TL.total = t;
  // caption chunks: ≤3 words, broken at sentence ends and pauses
  CH = []; let cur = null;
  for (const c of tl.cues) {
    const brk = !cur || cur.words.length >= 3 || c.t0 - cur.t1 > 0.25 || /[.?!:,]$/.test(cur.words[cur.words.length - 1]);
    if (brk) { cur = { t0: c.t0, t1: c.t1, words: [c.text] }; CH.push(cur); } else { cur.words.push(c.text); cur.t1 = c.t1; }
  }
}
export const DUR = () => TL.total;

// ------------------------------------------------------------------ helpers
function cam(ctx, cx, cy, z = 1, r = 0) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.rotate(r); ctx.translate(-cx, -cy); }
function ground(ctx, col, floorY = 1190) {
  ctx.fillStyle = col; ctx.fillRect(-3000, -3000, 7000, 7000);
  plane(ctx, rect(-600, floorY, W + 1200, 2000), shd(col, 0.16), { grain: 0.3 });
  ink(ctx, [[-40, floorY], [460, floorY - 2]], 4, { breaks: 0.3, seed: 5 }); ink(ctx, [[540, floorY - 1], [W + 40, floorY + 1]], 4, { breaks: 0.3, seed: 6 });
}
function wallBand(ctx, col, y0, y1) { plane(ctx, rect(-600, y0, W + 1200, y1 - y0), tint(col, 0.35), { grain: 0.25 }); }
function title(ctx, str, x, y, px, o = {}) { text(ctx, str, x, y, { font: `${px}px Slab`, fill: o.fill || PAL.ink, plate: o.plate || PAL.white, off: [5, 5], align: 'center', maxW: o.maxW || 980 }); }
function header(ctx, u, n, label, col) {
  const k = eo(seg(twos(u), 0.1, 0.5)); if (k <= 0) return;
  ctx.save(); ctx.translate(0, -(1 - k) * 300);
  shape(ctx, ellipse(150, 200, 70, 70, 40), { fill: PAL.ink, line: 0, seed: 700, grain: 0.1, off: [0, 0] });
  text(ctx, String(n), 150, 228, { font: '80px Slab', fill: PAL.paper, align: 'center' });
  text(ctx, `HAKBANG ${n} NG 3`, 250, 168, { font: '600 28px Jost', fill: PAL.ink, track: 6 });
  text(ctx, label, 248, 240, { font: '62px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 4], maxW: 790 });
  ctx.restore();
}
function tag(ctx, u, u0, str, x, y, col = PAL.coral, px = 40) {
  const k = pop(u, u0); if (k <= 0) return;
  const font = `600 ${px}px Jost`, w = measure(ctx, str, font) + 110, h = px + 40;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-w / 2, -h / 2, w, h, 14), { fill: PAL.paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, -w / 2 + 40, 0, 18, { n: 8, inner: 0.42, fill: col, off: [0, 0], rot: u * 0.6 });
  text(ctx, str, 22, px * 0.36, { font, fill: PAL.ink, align: 'center' });
  ctx.restore();
}
function medallion(ctx, k, x, y, n, col, r = 120) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.2, { n: 16, inner: 0.84, fill: PAL.white, off: [0, 0], rot: n * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: col, line: 5, seed: 730 + n, grain: 0.3 });
  text(ctx, String(n), 0, r * 0.38, { font: `${Math.round(r * 1.1)}px Slab`, fill: PAL.ink, plate: PAL.white, off: [5, 5], align: 'center' });
  ctx.restore();
}
const blink = (u, seed) => { const p = 3.1 + hash(seed) * 1.6, f = (u + hash(seed, 2) * 3) % p; return f < 0.12 ? 1 : 0; };
const talking = (u, b, i, dur) => u >= b[i] && u < b[i] + dur;
function sentDur(sh, i) { return ((sh.b[i + 1] ?? sh.dur - 0.6) - sh.b[i]) - 0.3; }
function crowd(ctx, y, u, n = 9, seed = 0, clap = false) {
  const cols = [PAL.coral, PAL.teal, PAL.mustard, PAL.blue, PAL.plum, PAL.avocado];
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * W / n + (hash(i, seed) - 0.5) * 40, yy = y + (i % 2) * 30 + (clap ? -Math.abs(Math.sin(u * 9 + i)) * 10 : 0);
    shape(ctx, [[x - 62, yy + 200], [x - 52, yy + 70], [x + 52, yy + 70], [x + 62, yy + 200]], { fill: cols[(i + seed) % cols.length], line: 4, seed: 800 + i, grain: 0.3 });
    shape(ctx, ellipse(x, yy, 46, 54, 24), { fill: i % 3 ? PAL.skin : '#D99B6E', line: 4, seed: 820 + i, grain: 0.1 });
    shape(ctx, spline([[x - 46, yy - 6], [x - 40, yy - 50], [x, yy - 60], [x + 40, yy - 50], [x + 46, yy - 6], [x, yy - 30]], true, 4), { fill: [PAL.hair, GREY, '#5A3A2A'][i % 3], line: 0, seed: 840 + i, grain: 0.3 });
  }
}

// ------------------------------------------------------------------ scenes
const S = {};
S.title = (ctx, u, sh) => {
  const col = PAL.mustard; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
  rays(ctx, W / 2, 760, 30, 1700, tint(col, 0.35), { rot: u * 0.05, alpha: 0.55 });
  for (let i = 0; i < 9; i++) sparkle(ctx, 120 + hash(i, 1) * 840, 220 + hash(i, 2) * 1050, 16 + hash(i, 3) * 22, { rot: u * 0.4 + i, fill: PAL.white, alpha: 0.5 + 0.5 * Math.sin(u * 3 + i) });
  const k0 = pop(u, 0.25) * (1 - seg(u, sh.b[2] - 0.2, sh.b[2] + 0.05));
  if (k0 > 0) { ctx.save(); ctx.translate(W / 2, 300); ctx.scale(k0, k0); text(ctx, 'Isang Pelikulang', 0, 0, { font: '700 78px Oleo', fill: PAL.ink, plate: PAL.white, off: [4, 4], align: 'center' }); text(ctx, 'Pang-Barangay', 0, 92, { font: '700 78px Oleo', fill: PAL.ink, plate: PAL.white, off: [4, 4], align: 'center' }); ctx.restore(); }
  // barangay arch
  const k1 = pop(u, sh.b[1] - 0.1, 0.4);
  if (k1 > 0) { ctx.save(); ctx.translate(W / 2, 1220); ctx.scale(k1, k1);
    shape(ctx, rect(-380, -330, 40, 330), { fill: PAL.coral, line: 4, seed: 600 }); shape(ctx, rect(340, -330, 40, 330), { fill: PAL.coral, line: 4, seed: 601 });
    shape(ctx, spline([[-420, -330], [0, -420], [420, -330], [420, -250], [0, -330], [-420, -250]], true, 8), { fill: PAL.teal, line: 4.5, seed: 602, grain: 0.3 });
    text(ctx, 'BARANGAY MALIGAYA', 0, -318, { font: '46px Slab', fill: PAL.white, align: 'center', maxW: 720 });
    ctx.restore(); }
  const k2 = pop(u, sh.b[2] - 0.05, 0.35);
  if (k2 > 0) { ctx.save(); ctx.translate(W / 2, 640); ctx.scale(k2, k2); ctx.rotate(-0.04 * (1 - k2));
    star(ctx, 0, 0, 470, { n: 18, inner: 0.86, fill: PAL.white, off: [0, 0], rot: u * 0.1 });
    shape(ctx, ellipse(0, 0, 440, 300, 64), { fill: PAL.coral, line: 6, seed: 610, grain: 0.3 });
    title(ctx, 'ANG TOLL', 0, -30, 112, { fill: PAL.white, plate: PAL.ink });
    title(ctx, 'NG TSISMIS', 0, 100, 96, { fill: PAL.white, plate: PAL.ink });
    ctx.restore();
    coin(ctx, W / 2 + 330, 1010 - Math.abs(Math.sin(u * 4)) * 60, 54); }
};
S.law = (ctx, u, sh) => {
  const col = PAL.blue; ground(ctx, col); wallBand(ctx, col, 980, 1190);
  const b = sh.b, raise = ss(seg(u, b[1] - 0.2, b[1] + 0.3));
  const sign = (c, x, y, a) => { c.save(); c.translate(x, y - 40); c.rotate(0.05);
    shape(c, rect(-8, 0, 16, 140), { fill: PAL.kraft, line: 3, seed: 620 }); shape(c, rrect(-150, -170, 300, 180, 14), { fill: PAL.paper, line: 4.5, seed: 621, grain: 0.15 });
    text(c, 'BAWAT TSISMIS', 0, -110, { font: '600 30px Jost', fill: PAL.ink, align: 'center', track: 3 }); text(c, '= ₱1', 0, -30, { font: '76px Slab', fill: PAL.coralD, plate: PAL.white, off: [3, 3], align: 'center' }); c.restore(); };
  const kap = P(KAP, { x: 330, y: 1190, s: 1.1, view: 'front', talk: u < b[2] + sentDur(sh, 2), blink: blink(u, 1), face: 'happy',
    armF: { a1: lerp(1.36, -1.25, raise), a2: lerp(1.5, -1.5, raise) }, handF: raise > 0.5 ? 'grip' : 'open', hold: raise > 0.5 ? { hand: 'F', draw: sign } : null });
  person(ctx, kap, u);
  // chest
  const kc = pop(u, b[2] - 0.1, 0.35);
  if (kc > 0) { ctx.save(); ctx.translate(820, 1190); ctx.scale(kc, kc);
    shape(ctx, rrect(-150, -200, 300, 200, 16), { fill: PAL.kraft, line: 5, seed: 630, grain: 0.35, shade: [{ pts: rect(60, -210, 120, 220), color: PAL.kraftD, alpha: 0.5 }] });
    shape(ctx, spline([[-160, -200], [-150, -270], [0, -300], [150, -270], [160, -200]], true, 6), { fill: PAL.kraftL, line: 5, seed: 631, grain: 0.3 });
    ink(ctx, [[-150, -120], [150, -120]], 6, { seed: 632, color: PAL.ink, taper: false }); shape(ctx, rrect(-22, -150, 44, 50, 6), { fill: PAL.mustard, line: 3, seed: 633 });
    shape(ctx, rrect(-60, -212, 120, 14, 6), { fill: PAL.ink, line: 0, seed: 634, off: [0, 0] });
    text(ctx, 'KABAN NG', 0, -60, { font: '600 30px Jost', fill: PAL.ink, align: 'center', track: 4 }); text(ctx, 'BARANGAY', 0, -24, { font: '600 30px Jost', fill: PAL.ink, align: 'center', track: 4 });
    ctx.restore(); }
  // coin: pops at the "piso" line, then arcs into the chest
  const t0 = b[1] + 2.2, k = pop(u, t0), f = ss(seg(u, b[2] + 1.0, b[2] + 1.9));
  if (k > 0 && f < 1) { const x = lerp(610, 820, f), y = lerp(640, 960, f) - Math.sin(f * Math.PI) * 260; if (f === 0) star(ctx, x, y, 110 * k, { n: 12, inner: 0.55, fill: PAL.white, off: [0, 0], rot: u }); coin(ctx, x, y, 62 * k * (1 - f * 0.4)); }
  if (f >= 1) for (let i = 0; i < 5; i++) sparkle(ctx, 820 + Math.cos(i * 1.3) * 190, 900 + Math.sin(i * 1.3) * 90, 26 * (1 - seg(u, b[2] + 1.9, b[2] + 3)), { fill: PAL.white, rot: i });
};
function pair(ctx, u, sh, o = {}) {
  const b = sh.b;
  fence(ctx, -40, 380, 1190, PAL.white, 170); fence(ctx, 700, W + 40, 1190, PAL.white, 170);
  const rosa = P(ROSA, { x: 230, y: 1190, s: 0.98, dir: 1, talk: o.rosaTalk, blink: blink(u, 2), face: o.rosaFace || 'neutral',
    armF: o.rosaArm || { a1: 0.4, a2: -0.6 }, handF: 'open' });
  const tony = P(TONY, { x: 850, y: 1190, s: 0.98, dir: -1, talk: o.tonyTalk, blink: blink(u, 3), face: o.tonyFace || 'neutral',
    armF: o.tonyArm, handF: o.tonyHand || 'open' });
  person(ctx, rosa, u); person(ctx, tony, u);
  return { rosa, tony };
}
function benBubble(ctx, cx, cy, w, h, tx, ty, k, what) {
  bubble(ctx, cx, cy, w, h, tx, ty, k, c => {
    // tiny Mang Ben: a head with a moustache, then the rumour's picture
    shape(c, ellipse(cx - w * 0.22, cy, 44, 52, 24), { fill: '#D99B6E', line: 4, seed: 860 });
    ink(c, [[cx - w * 0.22 - 22, cy + 18], [cx - w * 0.22 + 22, cy + 18]], 7, { color: PAL.hair, seed: 861, taper: true });
    [-14, 14].forEach((d, i) => shape(c, ellipse(cx - w * 0.22 + d, cy - 8, 5, 7, 10), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] }));
    shape(c, spline([[cx - w * 0.22 - 44, cy - 10], [cx - w * 0.22 - 30, cy - 56], [cx - w * 0.22 + 30, cy - 56], [cx - w * 0.22 + 44, cy - 10], [cx - w * 0.22, cy - 34]], true, 4), { fill: PAL.hair, line: 0, seed: 862 });
    if (what === 'motor') motor(c, cx + w * 0.16, cy + 34, 0.62);
    if (what === 'lotto') lotto(c, cx + w * 0.17, cy + 4, 0.85);
    if (what === 'plane') { airplane(c, cx + w * 0.14, cy - 10, 0.7); heart(c, cx + w * 0.34, cy + 34, 22); heart(c, cx + w * 0.02, cy + 50, 16, PAL.pinkD); }
  });
}
S.step1 = (ctx, u, sh) => {
  const col = PAL.avocado, b = sh.b; ground(ctx, col);
  pair(ctx, u, sh, { rosaTalk: talking(u, b, 1, sentDur(sh, 1)), tonyFace: u > b[1] + 1 ? 'wow' : 'neutral', rosaFace: 'smug',
    tonyArm: u > b[1] ? { a1: -0.4, a2: -2.2 } : null, tonyHand: u > b[1] ? 'open' : 'open' });
  benBubble(ctx, 520, 540, 520, 300, 330, 700, pop(u, b[1] + 0.1, 0.35), 'motor');
  tag(ctx, u, b[2], 'LIBRE MAKINIG', W / 2, 860, PAL.coral, 44);
  header(ctx, u, 1, 'Marinig ang tsismis', col);
};
function booth(ctx, x, y, s, lift, coinK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rect(-90, -300, 180, 300), { fill: PAL.paper, line: 5, seed: 640, grain: 0.3, shade: [{ pts: rect(40, -310, 80, 320), color: PAL.paperD, alpha: 0.9 }] });
  shape(ctx, rrect(-60, -250, 120, 90, 8), { fill: PAL.blueL, line: 4, seed: 641, grain: 0.1 });
  shape(ctx, [[-120, -300], [120, -300], [100, -360], [-100, -360]], { fill: PAL.coral, line: 5, seed: 642, grain: 0.3 });
  for (let i = 0; i < 4; i++) shape(ctx, [[-100 + i * 50, -360], [-80 + i * 50, -360], [-90 + i * 52, -300], [-110 + i * 52, -300]], { fill: PAL.white, line: 0, seed: 643 + i, grain: 0.1, off: [0, 0] });
  shape(ctx, rrect(-80, -440, 160, 66, 10), { fill: PAL.mustard, line: 4, seed: 648 });
  text(ctx, 'TOLL ₱1', 0, -393, { font: '40px Slab', fill: PAL.ink, align: 'center' });
  // barrier arm pivots at the booth's right side
  ctx.save(); ctx.translate(96, -110); ctx.rotate(-lift * 1.3);
  shape(ctx, rect(0, -12, 260, 24), { fill: PAL.white, line: 4, seed: 650 });
  for (let i = 0; i < 4; i++) shape(ctx, rect(20 + i * 64, -12, 30, 24), { fill: PAL.coral, line: 0, seed: 651 + i, off: [0, 0] });
  ctx.restore();
  shape(ctx, ellipse(96, -110, 16, 16, 12), { fill: PAL.ink, line: 0, seed: 656, off: [0, 0] });
  if (coinK > 0) coin(ctx, 0, -175 + (1 - coinK) * -60, 30);
  ctx.restore();
}
S.step2 = (ctx, u, sh) => {
  const col = PAL.pink, b = sh.b; ground(ctx, col);
  const pay = b[2] + 0.15, lift = ss(seg(u, pay + 0.25, pay + 0.7)), go = ss(seg(u, pay + 0.6, pay + 1.6));
  pair(ctx, u, sh, { rosaFace: 'smug', tonyFace: go >= 1 ? 'wow' : 'neutral', tonyArm: go > 0.6 ? { a1: -0.4, a2: -2.2 } : null });
  const kb = pop(u, b[1] + 0.5, 0.4);
  if (kb > 0) booth(ctx, 540, 1190, 0.9 * kb, lift, u > pay ? 1 - ss(seg(u, pay, pay + 0.25)) : 0);
  if (u > pay - 0.4 && u < pay + 0.3) coin(ctx, 540, lerp(700, 1010, ss(seg(u, pay - 0.4, pay))), 34);
  if (u > pay && u < pay + 0.8) star(ctx, 540, 860, 90 * (1 - seg(u, pay, pay + 0.8)), { n: 10, inner: 0.5, fill: PAL.white, off: [0, 0] });
  // the bubble: leaves Rosa, waits at the booth, crosses after the coin
  const leave = ss(seg(u, b[1] + 0.8, b[1] + 2.0));
  const bx = lerp(lerp(300, 470, leave), 790, go), by = lerp(560, 600, leave) - Math.sin(go * Math.PI) * 60;
  benBubble(ctx, bx, by, 380, 240, lerp(300, 820, go), 730, pop(u, 0.4, 0.35) * 0.95, 'motor');
  header(ctx, u, 2, 'Ipasa ito', col);
};
S.step3 = (ctx, u, sh) => {
  const col = PAL.blue, b = sh.b; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
  // two floors of neighbours: a zig-zag chain of passes
  const rows = [[700, 0.62], [1190, 0.72]];
  rows.forEach(([y], i) => { plane(ctx, rect(-40, y, W + 80, 26 + i * 700), shd(col, 0.16), { grain: 0.3 }); ink(ctx, [[-20, y], [W + 20, y]], 4, { breaks: 0.3, seed: 20 + i }); });
  const who = [P(ROSA, { x: 180, y: 700, s: 0.62, dir: 1 }), P(TONY, { x: 900, y: 700, s: 0.62, dir: -1 }), P(JUN, { x: 180, y: 1190, s: 0.72, dir: 1 }), P(LITA, { x: 900, y: 1190, s: 0.72, dir: -1 })];
  const stage = u < b[2] ? 1 : u < b[3] ? 2 : 3;
  who.forEach((p, i) => person(ctx, { ...p, blink: blink(u, 10 + i), face: i <= stage ? (i === stage ? 'wow' : 'smug') : 'neutral', talk: i === stage - 1 && u > b[stage] && u < b[stage] + sentDur(sh, stage) }, u));
  // mini booths at each pass
  [[540, 700, 0.42], [540, 960, 0.42], [540, 1190, 0.5]].forEach(([x, y, s], i) => { const k = pop(u, b[i + 1] - 0.1, 0.3); if (k > 0) booth(ctx, x, y, s * k, ss(seg(u, b[i + 1] + 0.6, b[i + 1] + 0.9)), 0); });
  const what = ['motor', 'lotto', 'plane'][stage - 1], sz = [1, 1.18, 1.38][stage - 1];
  const pos = [[540, 380], [540, 860], [540, 1500]][stage - 1], tail = [[700, 500], [380, 980], [760, 1300]][stage - 1];
  const kk = pop(u, b[stage] + 0.05, 0.35);
  benBubble(ctx, pos[0], pos[1], 470 * sz, 280 * sz, tail[0], tail[1], kk, what);
  // ₱ counter, top right
  const n = [1, 2, 3].filter(i => u > b[i] + 0.7).length + (u > b[3] + 2.4 ? 2 : 0);
  if (n > 0) { const kc = pop(u, b[1] + 0.7, 0.3); ctx.save(); ctx.translate(930, 360); ctx.scale(kc, kc); shape(ctx, ellipse(0, 0, 96, 96, 40), { fill: PAL.mustard, line: 5, seed: 660 }); text(ctx, '₱' + n, 0, 26, { font: '72px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 4], align: 'center' }); ctx.restore(); }
  header(ctx, u, 3, 'Panoorin itong lumaki', col);
};
function hoop(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rect(-14, -560, 28, 560), { fill: PAL.ink, line: 0, seed: 670, off: [0, 0] });
  shape(ctx, rrect(-170, -760, 340, 220, 10), { fill: PAL.white, line: 5, seed: 671 }); ink(ctx, rect(-60, -700, 120, 90), 5, { closed: true, color: PAL.coral, seed: 672 });
  ink(ctx, ellipse(0, -560, 76, 18, 30), 7, { closed: true, color: PAL.coral, seed: 673 });
  for (let i = 0; i < 6; i++) ink(ctx, [[-70 + i * 28, -556], [-46 + i * 18, -470]], 2.6, { seed: 674 + i, color: PAL.white });
  ctx.restore();
}
function lamp(ctx, x, y, on) {
  if (on > 0) { ctx.save(); ctx.globalAlpha = 0.45 * on; ctx.fillStyle = PAL.mustardL; ctx.beginPath(); ctx.moveTo(x + 60, y - 470); ctx.lineTo(x - 40, y); ctx.lineTo(x + 180, y); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ink(ctx, [[x, y], [x, y - 500], [x + 60, y - 500]], 10, { seed: 680 + x, taper: false });
  shape(ctx, spline([[x + 20, y - 500], [x + 100, y - 500], [x + 84, y - 470], [x + 36, y - 470]], true, 3), { fill: on > 0.5 ? PAL.mustardL : PAL.chrome, line: 4, seed: 681 + x });
}
S.result = (ctx, u, sh) => {
  const b = sh.b, panel = u < b[1] - 0.15 ? 0 : u < b[2] - 0.15 ? 1 : 2, cols = [PAL.teal, NAVY, PAL.coral], col = cols[panel];
  const pu = u - [0, b[1] - 0.15, b[2] - 0.15][panel];
  ground(ctx, col, 1240);
  rays(ctx, W / 2, 760, 30, 1500, tint(col, 0.25), { rot: u * 0.05, alpha: 0.4 });
  if (panel === 0) {
    plane(ctx, rect(60, 1240, 960, 300), PAL.kraftL, { grain: 0.3 }); ink(ctx, [[540, 1240], [540, 1540]], 5, { seed: 690, color: PAL.white }); ink(ctx, ellipse(540, 1390, 110, 60, 30), 5, { closed: true, seed: 691, color: PAL.white });
    hoop(ctx, 540, 1240, pop(pu, 0.2, 0.4));
    const by = 600 + Math.abs(Math.cos(pu * 3)) * -260 + 260; shape(ctx, ellipse(800, by, 50, 50, 30), { fill: PAL.coral, line: 4, seed: 692 }); ink(ctx, [[750, by], [850, by]], 3, { seed: 693 });
    tag(ctx, pu, 0.5, '1 BUWAN: BASKETBALL COURT', W / 2, 330, PAL.mustard, 36);
  } else if (panel === 1) {
    for (let i = 0; i < 4; i++) lamp(ctx, 80 + i * 250, 1240, ss(seg(pu, 0.6 + i * 0.35, 0.8 + i * 0.35)));
    for (let i = 0; i < 7; i++) sparkle(ctx, 80 + hash(i, 5) * 920, 180 + hash(i, 6) * 400, 14, { fill: PAL.white, rot: i + pu, alpha: 0.6 });
    tag(ctx, pu, 0.3, '3 BUWAN: ILAW SA BAWAT KANTO', W / 2, 330, PAL.mustard, 34);
  } else {
    const k = pop(pu, 0.15, 0.4); ctx.save(); ctx.translate(W / 2, 760); ctx.scale(k, k);
    shape(ctx, kidney(0, 0, 380, 0.2), { fill: PAL.avocado, line: 5, seed: 700, grain: 0.35 });
    star(ctx, 40, -10, 90, { n: 5, inner: 0.45, fill: PAL.mustard, line: 4, off: [0, 0], rot: Math.sin(pu * 2) * 0.1 });
    ctx.restore();
    coinStack(ctx, 230, 1240, Math.floor(clamp(pu / 3) * 18)); coinStack(ctx, 850, 1240, Math.floor(clamp((pu - 0.5) / 3) * 14));
    const kb = pop(pu, b[2] - b[2] + 1.6, 0.35);
    if (kb > 0) { ctx.save(); ctx.translate(W / 2, 330); ctx.scale(kb, kb); shape(ctx, [[-470, -70], [470, -70], [430, 0], [470, 70], [-470, 70], [-430, 0]], { fill: PAL.mustard, line: 5, seed: 705 });
      text(ctx, 'PINAKAMAYAMANG BARANGAY', 0, 18, { font: '48px Slab', fill: PAL.ink, align: 'center', maxW: 820 }); ctx.restore(); }
  }
};
S.probe = (ctx, u, sh) => {
  const col = PAL.avocado, b = sh.b; ground(ctx, col); wallBand(ctx, col, 980, 1190);
  // chart board
  shape(ctx, rrect(380, 280, 640, 720, 14), { fill: PAL.paper, line: 5, seed: 710, grain: 0.2 });
  text(ctx, 'SAAN GALING ANG PISO?', 700, 350, { font: '600 30px Jost', fill: PAL.ink, align: 'center', track: 3 });
  const bars = [['PALENGKE', 0.18, b[2]], ['SIMBAHAN', 0.12, b[3]], ['BARBERYA', 0.15, b[4]]];
  bars.forEach(([n, h, tx], i) => { const x = 440 + i * 140, hh = 520 * h * ss(seg(u, 0.4 + i * 0.15, 0.9 + i * 0.15));
    shape(ctx, rect(x, 900 - hh, 100, hh), { fill: [PAL.blue, PAL.plum, PAL.teal][i], line: 3.6, seed: 711 + i });
    text(ctx, n, x + 50, 940, { font: '600 19px Jost', fill: PAL.ink, align: 'center', track: 1 });
    const kx = pop(u, tx + 0.15, 0.25); if (kx > 0) { ctx.save(); ctx.translate(x + 50, 900 - hh - 40); ctx.scale(kx, kx); ink(ctx, [[-40, -40], [40, 40]], 12, { color: PAL.coral, seed: 720 + i }); ink(ctx, [[40, -40], [-40, 40]], 12, { color: PAL.coral, seed: 724 + i }); ctx.restore(); } });
  const tall = ss(seg(u, b[5], b[5] + 0.8)), hh = 560 * (0.08 + 0.92 * tall), x = 860;
  shape(ctx, rect(x, 900 - hh, 110, hh), { fill: PAL.mustard, line: 4, seed: 730 });
  text(ctx, '?', x + 55, 940, { font: '34px Slab', fill: PAL.ink, align: 'center' });
  if (tall >= 1) star(ctx, x + 55, 900 - hh, 70 + 10 * Math.sin(u * 6), { n: 10, inner: 0.5, fill: PAL.white, off: [0, 0], rot: u });
  const kap = P(KAP, { x: 200, y: 1190, s: 0.95, dir: 1, blink: blink(u, 4), face: u > b[5] + 0.6 ? 'shock' : 'frown', look: [6, -4],
    armF: { a1: -0.5, a2: -0.2 }, handF: 'point' });
  person(ctx, kap, u);
  const kq = pop(u, b[1] - 0.05, 0.3) * (1 - seg(u, b[2] - 0.2, b[2]));
  bubble(ctx, 190, 420, 190, 170, 200, 620, kq, c => text(c, '?', 190, 460, { font: '110px Slab', fill: PAL.ink, align: 'center' }));
};
function store(ctx, u) {
  shape(ctx, rect(70, 380, 940, 810), { fill: PAL.paper, line: 6, seed: 740, grain: 0.3, shade: [{ pts: rect(860, 370, 200, 830), color: PAL.paperD, alpha: 0.9 }] });
  // awning
  const aw = []; for (let i = 0; i < 9; i++) aw.push(i);
  aw.forEach(i => shape(ctx, [[40 + i * 111, 400], [151 + i * 111, 400], [151 + i * 111, 520], [96 + i * 111, 550], [40 + i * 111, 520]], { fill: i % 2 ? PAL.white : PAL.coral, line: 4, seed: 741 + i, grain: 0.2 }));
  shape(ctx, rrect(160, 250, 760, 130, 12), { fill: PAL.teal, line: 5, seed: 752, grain: 0.3 });
  text(ctx, "ALING NENA'S", 540, 300, { font: '600 34px Jost', fill: PAL.white, align: 'center', track: 6 });
  text(ctx, 'SARI-SARI STORE', 540, 360, { font: '52px Slab', fill: PAL.white, plate: PAL.ink, off: [3, 3], align: 'center', maxW: 700 });
  // window with grill
  shape(ctx, rect(170, 600, 740, 420), { fill: shd(PAL.mustard, 0.55), line: 5, seed: 753, grain: 0.2 });
  for (let r = 0; r < 2; r++) { ink(ctx, [[180, 760 + r * 140], [900, 760 + r * 140]], 8, { color: PAL.kraftD, seed: 754 + r, taper: false });
    for (let j = 0; j < 9; j++) shape(ctx, rrect(200 + j * 78, 700 + r * 140 - (j % 3) * 8, 46, 60 + (j % 3) * 8, 8), { fill: [PAL.coral, PAL.teal, PAL.mustardL, PAL.blue, PAL.avocado][(j + r) % 5], line: 3, seed: 760 + j + r * 9, grain: 0.1 }); }
  shape(ctx, rect(140, 1000, 800, 190), { fill: PAL.kraft, line: 5, seed: 780, grain: 0.35, shade: [{ pts: rect(140, 1000, 800, 30), color: PAL.kraftD, alpha: 0.6 }] });
}
S.twist = (ctx, u, sh) => {
  const col = PAL.pink, b = sh.b; ground(ctx, col);
  const zoom = lerp(1.25, 1, eio(seg(u, 0, 1.6)));
  ctx.save(); cam(ctx, W / 2, H / 2 - 60 * (1 - zoom), zoom);
  store(ctx, u);
  // Aling Nena behind the counter (only her top half shows), coin tower beside her
  const nena = P(NENA, { x: 470, y: 1300, s: 0.9, view: 'front', blink: blink(u, 5), face: u > b[2] ? 'smug' : 'happy', talk: false,
    armF: { a1: -0.2, a2: -1.4 }, handF: 'open', armB: { a1: 2.0, a2: 1.0 }, handB: 'flat' });
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1005); ctx.clip(); person(ctx, nena, u); ctx.restore();
  shape(ctx, rect(140, 1000, 800, 30), { fill: PAL.kraftD, line: 4, seed: 781, grain: 0.3 });
  coinStack(ctx, 730, 1000, Math.floor(8 + 26 * clamp(u / (b[1] + 2))), 52);
  ctx.restore();
  // customers + double-pass bubbles
  [[b[3], 150, 'ASIN', JUN], [b[4], 930, 'SUKA', LITA]].forEach(([t0, x, item, who], i) => {
    const k = ss(seg(u, t0 - 0.4, t0 + 0.1)); if (k <= 0) return;
    const p = P(who, { x: lerp(i ? 1250 : -170, x, k), y: 1700, s: 0.8, dir: i ? -1 : 1, face: u > t0 + 1 ? 'wow' : 'neutral', blink: blink(u, 20 + i),
      armF: { a1: 0.6, a2: -0.2 }, handF: 'grip', hold: { hand: 'F', draw: (c, hx, hy) => { if (item === 'ASIN') { shape(c, rrect(hx + 10, hy - 70, 70, 90, 10), { fill: PAL.white, line: 3.4, seed: 790 }); text(c, 'ASIN', hx + 45, hy - 15, { font: '600 20px Jost', fill: PAL.ink, align: 'center' }); }
        else { shape(c, spline([[hx + 30, hy - 120], [hx + 50, hy - 120], [hx + 54, hy - 70], [hx + 72, hy - 40], [hx + 72, hy + 30], [hx + 8, hy + 30], [hx + 8, hy - 40], [hx + 26, hy - 70]], true, 3), { fill: PAL.blueL, line: 3.4, seed: 791 }); text(c, 'SUKA', hx + 40, hy - 4, { font: '600 18px Jost', fill: PAL.ink, align: 'center' }); } } } });
    person(ctx, p, u);
    benBubble(ctx, i ? 760 : 320, 1220, 330, 200, i ? 900 : 180, 1330, pop(u, t0 + 0.3, 0.3), ['lotto', 'plane'][i]);
  });
  const kx = pop(u, b[2] + 0.3, 0.3) * (1 - seg(u, b[3] - 0.5, b[3] - 0.2));
  if (kx > 0) { ctx.save(); ctx.translate(800, 600); ctx.scale(kx, kx); star(ctx, 0, 0, 120, { n: 12, inner: 0.6, fill: PAL.coral, line: 4, off: [0, 0], rot: u * 0.5 }); text(ctx, '×2', 0, 30, { font: '86px Slab', fill: PAL.white, plate: PAL.ink, off: [4, 4], align: 'center' }); ctx.restore(); }
};
function trophy(c, hx, hy) {
  c.save(); c.translate(hx + 20, hy - 30);
  shape(c, rrect(-34, 40, 68, 22, 4), { fill: PAL.kraftD, line: 3, seed: 795 }); shape(c, rect(-10, 0, 20, 42), { fill: PAL.mustardD, line: 3, seed: 796 });
  shape(c, spline([[-60, -130], [60, -130], [44, -40], [0, 0], [-44, -40]], true, 5), { fill: PAL.mustard, line: 4, seed: 797, shade: [{ pts: rect(10, -140, 60, 150), color: PAL.mustardD, alpha: 0.5 }] });
  ink(c, ellipse(-62, -96, 22, 30, 16, Math.PI * 0.5, Math.PI * 1.5), 6, { seed: 798 }); ink(c, ellipse(62, -96, 22, 30, 16, -Math.PI * 0.5, Math.PI * 0.5), 6, { seed: 799 });
  star(c, 0, -80, 26, { n: 5, inner: 0.45, fill: PAL.white, off: [0, 0] });
  c.restore();
}
S.award = (ctx, u, sh) => {
  const col = PAL.plum, b = sh.b; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
  rays(ctx, W / 2, 900, 30, 1500, tint(col, 0.18), { rot: u * 0.04, alpha: 0.6 });
  // curtains + banner
  [[-40, 170], [W - 170, W + 40]].forEach(([a, c2], i) => shape(ctx, [[a, 0], [c2, 0], [c2 - (i ? -60 : 60), 1250], [a, 1250]], { fill: PAL.coral, line: 5, seed: 900 + i, grain: 0.3, shade: [{ pts: rect(a + (c2 - a) * 0.5, 0, (c2 - a) * 0.5, 1260), color: PAL.coralD, alpha: 0.5 }] }));
  const kb = pop(u, 0.2, 0.4);
  if (kb > 0) { ctx.save(); ctx.translate(W / 2, 300); ctx.scale(kb, kb); shape(ctx, [[-450, -110], [450, -110], [410, 0], [450, 110], [-450, 110], [-410, 0]], { fill: PAL.mustard, line: 5, seed: 905, grain: 0.3 });
    text(ctx, 'PINAKAMALAKING TAXPAYER', 0, -10, { font: '50px Slab', fill: PAL.ink, align: 'center', maxW: 800 }); text(ctx, 'NG BARANGAY', 0, 66, { font: '600 40px Jost', fill: PAL.ink, align: 'center', track: 8 }); ctx.restore(); }
  plane(ctx, rect(100, 1190, 880, 120), PAL.kraft, { grain: 0.35 }); ink(ctx, [[100, 1190], [980, 1190]], 5, { seed: 906 });
  const give = ss(seg(u, b[1] - 0.4, b[1] + 0.2)), down = ss(seg(u, b[2] + 0.2, b[3] - 0.2));
  const kap = P(KAP, { x: 290, y: 1190, s: 0.92, dir: 1, face: 'happy', blink: blink(u, 6), armF: { a1: lerp(1.3, 0.1, give), a2: lerp(1.5, -0.3, give) }, handF: 'grip',
    hold: give < 0.98 && give > 0 ? { hand: 'F', draw: trophy } : null });
  const nx = lerp(700, 640, down), ny = lerp(1190, 1260, down);
  const nena = P(NENA, { x: nx, y: ny, s: 0.92, dir: -1, view: u > b[3] - 0.2 ? 'front' : 'q', face: u > b[3] ? 'smug' : 'happy', blink: blink(u, 7), talk: u > b[3] && u < b[3] + sentDur(sh, 3),
    armF: give >= 0.98 ? { a1: -1.2, a2: -1.6 } : { a1: 1.0, a2: 0.4 }, handF: 'grip', hold: give >= 0.98 ? { hand: 'F', draw: trophy } : null,
    armB: u > b[3] ? { a1: 2.6, a2: -2.8 } : null, handB: 'open' });
  person(ctx, kap, u); person(ctx, nena, u);
  crowd(ctx, 1460, u, 7, 2, u < b[2] + 1.5);
  const kq = pop(u, b[3] + 0.6, 0.3);
  bubble(ctx, 360, 640, 330, 240, 560, 760, kq, c => { shape(c, ellipse(320, 640, 48, 56, 24), { fill: PAL.skin, line: 4, seed: 910 }); text(c, '?', 300 + 120, 690, { font: '120px Slab', fill: PAL.coralD, align: 'center' });
    ink(c, [[296, 656], [344, 656]], 7, { color: PAL.hair, seed: 911 }); shape(c, spline([[272, 630], [282, 590], [356, 590], [368, 630], [320, 608]], true, 4), { fill: PAL.hair, line: 0, seed: 912 }); });
};
S.end = (ctx, u, sh) => {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  const r = lerp(20, 470, eo(seg(u, 0, 0.6)));
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 860, r, 0, TAU); ctx.clip();
  ctx.fillStyle = PAL.mustard; ctx.fillRect(0, 0, W, H); rays(ctx, W / 2, 860, 30, 600, PAL.mustardL, { rot: u * 0.1, alpha: 0.6 });
  title(ctx, 'WAKAS', W / 2, 870, 130);
  text(ctx, 'Ctrl Alt Delight', W / 2, 980, { font: '700 54px Oleo', fill: PAL.ink, plate: PAL.white, off: [3, 3], align: 'center' });
  ctx.restore();
  ink(ctx, ellipse(W / 2, 860, r, r, 72), 6, { closed: true, seed: 950, color: PAL.paper, breaks: 0.1 });
};

// ------------------------------------------------------------------ captions (1950s caption card at 69%)
function captions(ctx, t) {
  const c = CH.find(x => t >= x.t0 - 0.02 && t < x.t1 + 0.15); if (!c) return;
  const str = c.words.join(' ').replace(/[,;]$/, ''), f = fit(ctx, str, '700 {px}px Jost', 66, 900, 1, 40);
  const w = measure(ctx, f.lines[0], f.font) + 80, h = f.px + 46, y = H * 0.69 - h / 2, x = W / 2 - w / 2, k = back(seg(t, c.t0 - 0.02, c.t0 + 0.12), 1.6);
  ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.translate(-W / 2, -(y + h / 2));
  shape(ctx, rrect(x, y, w, h, 14), { fill: PAL.paper, line: 4, seed: 990, grain: 0.1, breaks: 0.05, off: [6, 6] });
  text(ctx, f.lines[0], W / 2, y + h / 2 + f.px * 0.35, { font: f.font, fill: PAL.ink, align: 'center' });
  ctx.restore();
}

// ------------------------------------------------------------------ the film
const IRIS = new Set(['step1', 'step2', 'step3', 'result']);
const MED = { law: [1, PAL.avocado], step1: [2, PAL.pink], step2: [3, PAL.blue] };
function drawShot(ctx, i, t) {
  const sh = SH[i], u = t - sh.t0; setClock(t);
  ctx.save(); S[sh.scene](ctx, u, sh); ctx.restore();
  // medallion stamps on the outgoing scene, then the next scene opens through it
  if (MED[sh.scene]) { const [n, col] = MED[sh.scene]; medallion(ctx, pop(u, sh.dur - 0.55, 0.25), W / 2, 760, n, col); }
}
export function renderFilm(ctx, t, Q) {
  t = Math.min(t, TL.total - 1e-3);
  const i = SH.findIndex(s => t >= s.t0 && t < s.t1), sh = SH[Math.max(0, i)];
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const u = t - sh.t0, ir = 0.45;
  if (i > 0 && IRIS.has(sh.scene) && u < ir) {
    drawShot(ctx, i - 1, sh.t0 - 1e-3);
    const r = 120 + (Math.hypot(W, H) - 120) * eio(u / ir);
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 760, r, 0, TAU); ctx.clip(); drawShot(ctx, i, t); ctx.restore();
    ink(ctx, ellipse(W / 2, 760, r, r, 90), 6, { closed: true, seed: 960 });
  } else if (sh.scene !== 'end' && i < SH.length - 1 && SH[i + 1].scene === 'end' && u > sh.dur - 0.5) {
    drawShot(ctx, i, t);   // iris-out on the last line
    const r = lerp(Math.hypot(W, H), 0, eio(seg(u, sh.dur - 0.5, sh.dur)));
    ctx.save(); ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, 700, Math.max(1, r), 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
  } else drawShot(ctx, i, t);
  if (!Q || !Q.get('nosubs')) captions(ctx, t);
  paperFinish(ctx, W, H, 1);
  ctx.restore();
}
