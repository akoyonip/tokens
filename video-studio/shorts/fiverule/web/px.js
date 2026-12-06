// Tiny 16-bit pixel engine: a 180x320 framebuffer, our own palette, outlined sprites, thresholded pixel text,
// Bayer dither. Everything snaps to whole pixels; the page scales the buffer x6 nearest-neighbour.
export const W = 180, H = 320;
export const C = {
  ink: '#1a1423', black: '#0b0a10', navy: '#262b55', blue: '#3e5ba9', sky: '#6fa8dc', ice: '#b8e0f0', white: '#f4f1e8',
  grey: '#8a8fa3', dgrey: '#4a4e63', lgrey: '#c3c6d1', brown: '#6b3e26', wood: '#a0673a', tan: '#d9a066', cream: '#efe0b9',
  skin: '#f2c099', skinD: '#c98a5b', red: '#c23b3b', dred: '#7d2433', orange: '#e8802e', yellow: '#f4d03f', gold: '#ffd56b',
  green: '#4f9a4a', lgreen: '#8fd16a', dgreen: '#2d5a3a', pink: '#e89ab0', purple: '#7a4a8c', teal: '#3aa7a0', plum: '#4a2a4f',
};
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;
export const eo = t => 1 - Math.pow(1 - clamp(t), 3);
export const back = (t, s = 2) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
export const hash = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
export const step = (t, fps = 8) => Math.floor(t * fps);   // limited animation: sprites change on an 8 fps clock

let g = null;
export function bind(ctx) { g = ctx; }
export const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export const P = (x, y, c) => R(x, y, 1, 1, c);
export function disk(cx, cy, r, c) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); R(cx - w, cy + y, w * 2 + 1, 1, c); } }
export function oval(cx, cy, rx, ry, c) { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.5)))); R(cx - w, cy + y, w * 2 + 1, 1, c); } }
export function line(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { P(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
export function box(x, y, w, h, fill, edge = C.ink) { R(x, y, w, h, edge); R(x + 1, y + 1, w - 2, h - 2, fill); }
// dithered vertical gradient between two colours
export function gradV(x, y, w, h, c0, c1) { for (let j = 0; j < h; j++) { const k = j / Math.max(1, h - 1); for (let i = 0; i < w; i++) P(x + i, y + j, bayer(x + i, y + j) < k ? c1 : c0); } }
export function ditherRect(x, y, w, h, c, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < k) P(x + i, y + j, c); }

// ---------- sprites: draw into an offscreen canvas, add a 1-px ink outline, cache ----------
const cache = new Map();
export function sprite(key, w, h, draw, outline = true) {
  if (cache.has(key)) return cache.get(key);
  const cv = new OffscreenCanvas(w + 2, h + 2), c = cv.getContext('2d'); const prev = g; g = c; g.translate(1, 1); draw(); g.setTransform(1, 0, 0, 1, 0, 0); g = prev;
  if (outline) {
    const d = c.getImageData(0, 0, w + 2, h + 2), a = d.data, o = new Uint8ClampedArray(a), W2 = w + 2;
    for (let y = 0; y < h + 2; y++) for (let x = 0; x < W2; x++) { const i = (y * W2 + x) * 4; if (a[i + 3] > 0) continue;
      let n = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W2 && Y < h + 2 && a[(Y * W2 + X) * 4 + 3] > 0) n = true; }
      if (n) { o[i] = 0x1a; o[i + 1] = 0x14; o[i + 2] = 0x23; o[i + 3] = 255; } }
    c.putImageData(new ImageData(o, W2, h + 2), 0, 0);
  }
  cache.set(key, cv); return cv;
}
// draw a cached sprite with its feet/anchor at (x,y); flip mirrors horizontally
export function blit(cv, x, y, o = {}) {
  const ax = o.ax ?? 0.5, ay = o.ay ?? 1, flip = o.flip, k = o.k ?? 1;
  const X = Math.round(x - cv.width * k * ax), Y = Math.round(y - cv.height * k * ay);
  g.save(); g.imageSmoothingEnabled = false;
  if (flip) { g.translate(X + cv.width * k, Y); g.scale(-1, 1); g.drawImage(cv, 0, 0, cv.width * k, cv.height * k); }
  else g.drawImage(cv, X, Y, cv.width * k, cv.height * k);
  g.restore();
}

// ---------- pixel text: render with the pixel font, threshold to 1-bit, colour, optional outline/shadow ----------
export function txtCanvas(str, size, col, o = {}) {
  const key = `T|${str}|${size}|${col}|${o.outline || ''}|${o.shadow || ''}`; if (cache.has(key)) return cache.get(key);
  const font = `${o.bold ? 700 : 500} ${size}px Pix`;
  const m = new OffscreenCanvas(4, 4).getContext('2d'); m.font = font; const w = Math.ceil(m.measureText(str).width) + 4, h = Math.ceil(size * 1.4) + 4;
  const c1 = new OffscreenCanvas(w, h), x1 = c1.getContext('2d'); x1.font = font; x1.textBaseline = 'top'; x1.fillStyle = '#fff'; x1.fillText(str, 2, 2);
  const d = x1.getImageData(0, 0, w, h).data, mask = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) mask[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  const cv = new OffscreenCanvas(w + 2, h + 2), c = cv.getContext('2d'); const prev = g; g = c;
  const put = (dx, dy, colr) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) P(x + 1 + dx, y + 1 + dy, colr); };
  if (o.outline) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) put(dx, dy, o.outline);
  if (o.shadow) put(1, 1, o.shadow);
  put(0, 0, col); g = prev; cache.set(key, cv); return cv;
}
export function txt(str, x, y, col = C.white, o = {}) {
  const cv = txtCanvas(str, o.size || 8, col, o), al = o.align || 'left';
  const X = al === 'center' ? x - cv.width / 2 : al === 'right' ? x - cv.width : x;
  g.save(); g.imageSmoothingEnabled = false;
  if (o.k && o.k !== 1) { g.translate(Math.round(x), Math.round(y)); g.scale(o.k, o.k); g.drawImage(cv, Math.round((X - x)), 0); }
  else g.drawImage(cv, Math.round(X), Math.round(y));
  g.restore(); return cv.width;
}
export function txtW(str, size = 8, bold = false) { const m = new OffscreenCanvas(4, 4).getContext('2d'); m.font = `${bold ? 700 : 500} ${size}px Pix`; return m.measureText(str).width; }
export function scaled(k, fn) { g.save(); g.scale(k, k); fn(); g.restore(); }
